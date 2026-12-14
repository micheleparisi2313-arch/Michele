import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { caricaStruttura } from "./programmi-server";
import { e1rm, type StrutturaProgramma, type VoceProgramma } from "./domain/programmi";

export type ProgrammaCliente = {
  id: string;
  name: string;
  description: string;
  start_date: string | null;
  status: "draft" | "active" | "completed" | "archived";
};

export type Seduta = {
  id: string;
  client_id: string;
  program_id: string | null;
  workout_id: string | null;
  workout_name: string;
  week_position: number | null;
  day: number | null;
  started_at: string;
  completed_at: string | null;
  skipped: boolean;
  perceived_difficulty: number | null;
  note: string;
  seen_by_coach_at: string | null;
};

export type SerieLog = {
  id: string;
  session_id: string;
  workout_item_id: string | null;
  exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  rpe: number | null;
  logged_at: string;
};

// Il programma in corso del cliente (il più recente tra quelli attivi) con la struttura e le sedute fatte.
export async function programmaInCorso(supabase: SupabaseClient, clientId: string) {
  const { data } = await supabase
    .from("programs")
    .select("id, name, description, start_date, status")
    .eq("client_id", clientId)
    .eq("status", "active")
    .order("start_date", { ascending: false })
    .limit(1)
    .maybeSingle<ProgrammaCliente>();
  if (!data) return null;
  const [struttura, { data: sedute }] = await Promise.all([
    caricaStruttura(supabase, data.id),
    supabase
      .from("workout_sessions")
      .select("*")
      .eq("program_id", data.id)
      .order("started_at", { ascending: false })
      .returns<Seduta[]>(),
  ]);
  const chiuse = (sedute ?? []).filter((s) => s.completed_at);
  return { programma: data, struttura, sedute: sedute ?? [], fatti: new Set(chiuse.map((s) => s.workout_id).filter((x): x is string => !!x)) };
}

export function vociDelWorkout(struttura: StrutturaProgramma, workoutId: string | null): VoceProgramma[] {
  for (const w of struttura.weeks) for (const wo of w.workouts) if (wo.id === workoutId) return wo.items;
  return [];
}

// Dettaglio di una seduta: prescrizioni, serie registrate e ultime serie dello stesso esercizio nelle sedute precedenti.
export async function caricaSeduta(supabase: SupabaseClient, sessionId: string) {
  const { data: seduta } = await supabase.from("workout_sessions").select("*").eq("id", sessionId).maybeSingle<Seduta>();
  if (!seduta) return null;
  const [{ data: voci }, { data: serie }] = await Promise.all([
    seduta.workout_id
      ? supabase.from("workout_items").select("*").eq("workout_id", seduta.workout_id).order("position").returns<VoceProgramma[]>()
      : Promise.resolve({ data: [] as VoceProgramma[] }),
    supabase.from("set_logs").select("*").eq("session_id", sessionId).order("set_number").returns<SerieLog[]>(),
  ]);
  const idEsercizi = [...new Set([...(voci ?? []).map((v) => v.exercise_id), ...(serie ?? []).map((s) => s.exercise_id)])];
  const [{ data: esercizi }, { data: precedenti }] = await Promise.all([
    idEsercizi.length
      ? supabase.from("exercises").select("id, name, exercise_assets(id, kind, title, url, storage_path)").in("id", idEsercizi)
      : Promise.resolve({ data: [] }),
    idEsercizi.length
      ? supabase
          .from("set_logs")
          .select("*")
          .eq("client_id", seduta.client_id)
          .in("exercise_id", idEsercizi)
          .neq("session_id", sessionId)
          .order("logged_at", { ascending: false })
          .limit(400)
          .returns<SerieLog[]>()
      : Promise.resolve({ data: [] as SerieLog[] }),
  ]);
  // Per ogni esercizio: le serie dell'ultima seduta precedente.
  const ultime = new Map<string, SerieLog[]>();
  for (const s of precedenti ?? []) {
    const lista = ultime.get(s.exercise_id);
    if (!lista) ultime.set(s.exercise_id, [s]);
    else if (lista[0].session_id === s.session_id) lista.push(s);
  }
  for (const l of ultime.values()) l.sort((a, b) => a.set_number - b.set_number);
  return {
    seduta,
    voci: voci ?? [],
    serie: serie ?? [],
    esercizi: (esercizi ?? []) as { id: string; name: string; exercise_assets: { id: string; kind: string; title: string; url: string | null; storage_path: string | null }[] }[],
    ultime,
  };
}

// Storico pesi per esercizio: miglior massimale stimato per seduta.
export async function storicoPesi(supabase: SupabaseClient, clientId: string, limite = 1000) {
  const { data } = await supabase
    .from("set_logs")
    .select("exercise_id, weight_kg, reps, logged_at, session_id, exercises(name)")
    .eq("client_id", clientId)
    .order("logged_at", { ascending: false })
    .limit(limite);
  type R = { exercise_id: string; weight_kg: number | null; reps: number | null; logged_at: string; session_id: string; exercises: { name: string } | null };
  const perEsercizio = new Map<string, { nome: string; punti: { data: string; kg: number; reps: number; stima: number | null }[] }>();
  for (const r of (data ?? []) as unknown as R[]) {
    if (r.weight_kg == null || r.reps == null) continue;
    const voce = perEsercizio.get(r.exercise_id) ?? { nome: r.exercises?.name ?? "Esercizio", punti: [] };
    const giorno = r.logged_at.slice(0, 10);
    const stima = e1rm(Number(r.weight_kg), r.reps);
    const esistente = voce.punti.find((p) => p.data === giorno);
    if (!esistente) voce.punti.push({ data: giorno, kg: Number(r.weight_kg), reps: r.reps, stima });
    else if ((stima ?? 0) > (esistente.stima ?? 0) || (stima == null && Number(r.weight_kg) > esistente.kg))
      Object.assign(esistente, { kg: Number(r.weight_kg), reps: r.reps, stima });
    perEsercizio.set(r.exercise_id, voce);
  }
  return [...perEsercizio.entries()].map(([id, v]) => ({ id, ...v, punti: v.punti.reverse() }));
}
