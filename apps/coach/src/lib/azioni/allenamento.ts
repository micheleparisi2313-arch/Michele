"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediCliente, richiediCoach } from "@/lib/auth";
import { messaggioErrore, numero, testo, type StatoForm } from "@/lib/form";

// --- Lato cliente -----------------------------------------------------------------------

// Apre (o riprende) la seduta di un workout del programma attivo.
export async function avviaSeduta(fd: FormData) {
  const { supabase, cliente } = await richiediCliente();
  const workoutId = testo(fd, "workout_id");
  const { data: w } = await supabase
    .from("workouts")
    .select("id, name, day, program_id, program_weeks(position)")
    .eq("id", workoutId)
    .single();
  if (!w) return;
  const { data: aperta } = await supabase
    .from("workout_sessions")
    .select("id")
    .eq("client_id", cliente.id)
    .eq("workout_id", workoutId)
    .is("completed_at", null)
    .eq("skipped", false)
    .maybeSingle();
  let id = aperta?.id as string | undefined;
  if (!id) {
    const { data, error } = await supabase
      .from("workout_sessions")
      .insert({
        client_id: cliente.id,
        program_id: w.program_id,
        workout_id: w.id,
        workout_name: w.name,
        day: w.day,
        week_position: (w.program_weeks as unknown as { position: number } | null)?.position ?? null,
      })
      .select("id")
      .single();
    if (error) throw new Error(messaggioErrore(error));
    id = data.id;
  }
  redirect(`/cliente/allenamento/seduta/${id}`);
}

export async function saltaWorkout(fd: FormData) {
  const { supabase, cliente } = await richiediCliente();
  const { data: w } = await supabase.from("workouts").select("id, name, day, program_id, program_weeks(position)").eq("id", testo(fd, "workout_id")).single();
  if (!w) return;
  await supabase.from("workout_sessions").insert({
    client_id: cliente.id,
    program_id: w.program_id,
    workout_id: w.id,
    workout_name: w.name,
    day: w.day,
    week_position: (w.program_weeks as unknown as { position: number } | null)?.position ?? null,
    skipped: true,
    completed_at: new Date().toISOString(),
  });
  revalidatePath("/cliente", "layout");
}

export type SerieRegistrata = {
  session_id: string;
  workout_item_id: string;
  exercise_id: string;
  set_number: number;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  rpe: number | null;
};

const entro = (v: number | null, min: number, max: number) => (v == null || Number.isNaN(v) ? null : Math.min(max, Math.max(min, v)));

export async function registraSerie(s: SerieRegistrata): Promise<StatoForm> {
  const { supabase, cliente } = await richiediCliente();
  const riga = {
    ...s,
    client_id: cliente.id,
    weight_kg: entro(s.weight_kg, 0, 1000),
    reps: entro(s.reps, 0, 500),
    duration_seconds: entro(s.duration_seconds, 0, 36000),
    rpe: entro(s.rpe, 1, 10),
  };
  const { error } = await supabase.from("set_logs").upsert(riga, { onConflict: "session_id,workout_item_id,set_number" });
  if (error) return { errore: messaggioErrore(error) };
  return { ok: "Serie salvata." };
}

export async function togliSerie(sessionId: string, itemId: string, setNumber: number): Promise<StatoForm> {
  const { supabase } = await richiediCliente();
  const { error } = await supabase.from("set_logs").delete().eq("session_id", sessionId).eq("workout_item_id", itemId).eq("set_number", setNumber);
  return error ? { errore: messaggioErrore(error) } : {};
}

export async function chiudiSeduta(sessionId: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCliente();
  const diff = numero(fd, "perceived_difficulty");
  const { error } = await supabase
    .from("workout_sessions")
    .update({
      completed_at: new Date().toISOString(),
      perceived_difficulty: diff == null ? null : Math.min(10, Math.max(1, Math.round(diff))),
      note: testo(fd, "note").slice(0, 2000),
    })
    .eq("id", sessionId);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath("/cliente", "layout");
  redirect(`/cliente/allenamento/storico/${sessionId}?fatto=1`);
}

export async function segnalaDolore(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, cliente } = await richiediCliente();
  const intensita = numero(fd, "intensity");
  const parte = testo(fd, "body_part");
  if (!parte) return { errore: "Indica dove senti dolore." };
  if (intensita == null || intensita < 1 || intensita > 10) return { errore: "Scegli un'intensità da 1 a 10." };
  const { error } = await supabase.from("pain_reports").insert({
    client_id: cliente.id,
    session_id: testo(fd, "session_id") || null,
    body_part: parte.slice(0, 80),
    intensity: Math.round(intensita),
    note: testo(fd, "note").slice(0, 1000),
  });
  if (error) return { errore: messaggioErrore(error) };
  return { ok: "Segnalazione inviata al tuo coach." };
}

export async function registraEsecuzione(exerciseId: string, sessionId: string | null, _nome: string, path: string): Promise<StatoForm> {
  const { supabase, cliente } = await richiediCliente();
  if (!path.startsWith(`${cliente.coach_id}/${cliente.id}/`)) return { errore: "Percorso del file non valido." };
  const { error } = await supabase.from("executions").insert({ client_id: cliente.id, session_id: sessionId, exercise_id: exerciseId, storage_path: path });
  if (error) return { errore: messaggioErrore(error) };
  return { ok: "Video inviato al tuo coach." };
}

// --- Lato coach ---------------------------------------------------------------------------

export async function segnaSedutaVista(fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from("workout_sessions").update({ seen_by_coach_at: new Date().toISOString() }).eq("id", testo(fd, "id"));
  revalidatePath("/coach/allenamenti");
}

export async function rispondiEsecuzione(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const { error } = await supabase
    .from("executions")
    .update({ coach_feedback: testo(fd, "coach_feedback").slice(0, 2000), seen_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath("/coach/esecuzioni");
  return { ok: "Risposta salvata." };
}
