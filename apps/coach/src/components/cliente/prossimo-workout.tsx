import { Bottone, cx } from "@/components/ui";
import { avviaSeduta, saltaWorkout } from "@/lib/azioni/allenamento";
import { GIORNI, type SettimanaProgramma, type WorkoutProgramma } from "@/lib/domain/programmi";

// Scheda "Prossimo allenamento" con Inizia / Salta, usata in Oggi e in Allenamento.
export function ProssimoWorkout({ week, workout, inCorso }: { week: SettimanaProgramma; workout: WorkoutProgramma; inCorso: boolean }) {
  return (
    <div className="rounded-2xl bg-abete p-5 text-neve">
      <p className="font-mono text-xs uppercase tracking-wider text-neve/70">
        Settimana {week.position} · {GIORNI[workout.day]}
      </p>
      <p className="mt-1 font-display text-2xl">{workout.name || "Allenamento"}</p>
      <p className="mt-1 text-sm text-neve/80">{workout.items.length} esercizi</p>
      <div className="mt-4 flex gap-2">
        <form action={avviaSeduta} className="flex-1">
          <input type="hidden" name="workout_id" value={workout.id} />
          <button className={cx("h-11 w-full rounded-xl bg-larice font-medium text-white")}>{inCorso ? "Riprendi" : "Inizia"}</button>
        </form>
        {!inCorso && (
          <form action={saltaWorkout}>
            <input type="hidden" name="workout_id" value={workout.id} />
            <Bottone variante="fantasma" className="h-11 text-neve">
              Salta
            </Bottone>
          </form>
        )}
      </div>
    </div>
  );
}
