import { Suspense } from "react";
import { Bottone, Caricamento, Etichetta, Intestazione, Scheda, Vuoto } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import { eliminaWorkoutModello } from "@/lib/azioni/programmi";
import type { VoceProgramma } from "@/lib/domain/programmi";

export const metadata = { title: "Workout e blocchi" };

export default function WorkoutBlocchi() {
  return (
    <>
      <Intestazione
        titolo="Workout e blocchi"
        sotto="Sedute intere o blocchi ricorrenti (per esempio il riscaldamento) salvati dall'editor con «Salva come modello». Li carichi in qualsiasi programma."
      />
      <Suspense fallback={<Caricamento righe={4} />}>
        <Elenco />
      </Suspense>
    </>
  );
}

async function Elenco() {
  const { supabase } = await richiediCoach();
  const [{ data }, { data: es }] = await Promise.all([
    supabase.from("workout_templates").select("id, name, kind, items").order("kind").order("name"),
    supabase.from("exercises").select("id, name"),
  ]);
  const nomi = new Map((es ?? []).map((e) => [e.id, e.name]));
  const righe = (data ?? []) as { id: string; name: string; kind: "workout" | "block"; items: Omit<VoceProgramma, "id">[] }[];
  if (righe.length === 0)
    return <Vuoto titolo="Niente di salvato per ora">Apri un programma e, su un workout, usa «Salva come modello».</Vuoto>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {righe.map((w) => (
        <Scheda
          key={w.id}
          titolo={
            <span className="flex items-center gap-2">
              {w.name} <Etichetta>{w.kind === "block" ? "Blocco" : "Workout"}</Etichetta>
            </span>
          }
          azioni={
            <form action={eliminaWorkoutModello}>
              <input type="hidden" name="id" value={w.id} />
              <Bottone variante="fantasma" title="Elimina">
                Elimina
              </Bottone>
            </form>
          }
        >
          <ol className="space-y-1 text-sm">
            {w.items.map((i, n) => (
              <li key={n} className="flex justify-between gap-3">
                <span>
                  {i.group_label && <span className="mr-1 font-mono text-larice">{i.group_label}</span>}
                  {nomi.get(i.exercise_id) ?? "Esercizio eliminato"}
                </span>
                <span className="font-mono text-xs text-roccia">
                  {i.sets ?? "-"}×{i.reps || "-"}
                </span>
              </li>
            ))}
          </ol>
        </Scheda>
      ))}
    </div>
  );
}
