import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StrutturaProgramma, VoceProgramma } from "./domain/programmi";
import type { EsercizioLeggero } from "@/components/programmi/tipi";

type Riga = {
  id: string;
  position: number;
  workouts: { id: string; day: number; name: string; position: number; workout_items: VoceProgramma[] }[];
};

// Legge settimane, workout ed esercizi di un programma nell'ordine giusto.
export async function caricaStruttura(supabase: SupabaseClient, programId: string): Promise<StrutturaProgramma> {
  const { data } = await supabase
    .from("program_weeks")
    .select("id, position, workouts(id, day, name, position, workout_items(*))")
    .eq("program_id", programId)
    .order("position");
  return {
    weeks: ((data ?? []) as Riga[]).map((w) => ({
      id: w.id,
      position: w.position,
      workouts: w.workouts
        .toSorted((a, b) => a.day - b.day || a.position - b.position)
        .map((wo) => ({
          id: wo.id,
          day: wo.day,
          name: wo.name,
          position: wo.position,
          items: wo.workout_items
            .toSorted((a, b) => a.position - b.position)
            .map((i) => ({
              id: i.id,
              exercise_id: i.exercise_id,
              position: i.position,
              group_label: i.group_label,
              group_kind: i.group_kind,
              set_type: i.set_type,
              sets: i.sets,
              reps: i.reps,
              rest_seconds: i.rest_seconds,
              weight: i.weight,
              rpe: i.rpe,
              rir: i.rir,
              tut: i.tut,
              note: i.note,
            })),
        })),
    })),
  };
}

// Stessa struttura con id nuovi: per creare un programma partendo da un modello.
export function conNuoviId(p: StrutturaProgramma): StrutturaProgramma {
  const id = () => crypto.randomUUID();
  return {
    weeks: p.weeks.map((w) => ({
      ...w,
      id: id(),
      workouts: w.workouts.map((wo) => ({ ...wo, id: id(), items: wo.items.map((i) => ({ ...i, id: id() })) })),
    })),
  };
}

// Elenco esercizi leggero per i selettori dell'editor (libreria di base + personali).
export async function caricaEserciziLeggeri(
  supabase: SupabaseClient,
  coach: { id: string; hide_base_exercises: boolean },
): Promise<EsercizioLeggero[]> {
  let q = supabase.from("exercises").select("id, coach_id, name, exercise_muscles(muscle_group, volume), exercise_assets(id)").order("name");
  if (coach.hide_base_exercises) q = q.eq("coach_id", coach.id);
  const { data } = await q;
  type R = { id: string; coach_id: string | null; name: string; exercise_muscles: EsercizioLeggero["muscoli"]; exercise_assets: { id: string }[] };
  return ((data ?? []) as R[]).map((e) => ({
    id: e.id,
    name: e.name,
    principale: e.exercise_muscles.find((m) => m.volume === 1)?.muscle_group ?? "",
    muscoli: e.exercise_muscles,
    mio: e.coach_id === coach.id,
    video: e.exercise_assets.length > 0,
  }));
}
