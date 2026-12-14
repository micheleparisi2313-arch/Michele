import { Etichetta } from "@/components/ui";
import type { caricaSeduta } from "@/lib/allenamento-server";
import { GIORNI, consiglioCarico, e1rm, secondiInTesto } from "@/lib/domain/programmi";
import { dataBreve } from "@/lib/domain/clienti";

type Dati = NonNullable<Awaited<ReturnType<typeof caricaSeduta>>>;

const TESTO_CONSIGLIO = { sali: "sopra il range", scendi: "sotto il range", ok: "nel range" };

// Riepilogo di una seduta: prescrizione e serie reali per esercizio. Usato dal coach e dal cliente.
export function DettaglioSeduta({ d }: { d: Dati }) {
  const nomi = new Map(d.esercizi.map((e) => [e.id, e.name]));
  const durata =
    d.seduta.completed_at && !d.seduta.skipped
      ? Math.round((new Date(d.seduta.completed_at).getTime() - new Date(d.seduta.started_at).getTime()) / 60000)
      : null;
  // Le serie di esercizi tolti dal programma dopo la seduta restano visibili in fondo.
  const orfane = d.serie.filter((s) => !d.voci.some((v) => v.id === s.workout_item_id));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-sm text-roccia">
        <span>{dataBreve(d.seduta.started_at)}</span>
        {d.seduta.week_position && <span>· Settimana {d.seduta.week_position}</span>}
        {d.seduta.day && <span>· {GIORNI[d.seduta.day]}</span>}
        {durata != null && <span>· {durata} min</span>}
        {d.seduta.skipped && <Etichetta colore="var(--larice)">Saltato</Etichetta>}
        {!d.seduta.completed_at && <Etichetta>In corso</Etichetta>}
        {d.seduta.perceived_difficulty && <Etichetta>Difficoltà percepita {d.seduta.perceived_difficulty}/10</Etichetta>}
      </div>
      {d.seduta.note && <p className="rounded-xl bg-morbido p-3 text-sm text-abete">“{d.seduta.note}”</p>}
      <ol className="space-y-3">
        {d.voci.map((v) => {
          const serie = d.serie.filter((s) => s.workout_item_id === v.id);
          const ultima = serie.at(-1);
          const c = v.set_type === "reps" && serie.length ? consiglioCarico(v.reps, ultima?.reps) : null;
          const migliore = Math.max(0, ...serie.map((s) => e1rm(s.weight_kg == null ? null : Number(s.weight_kg), s.reps) ?? 0));
          return (
            <li key={v.id} className="rounded-xl border border-dolomia bg-carta p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-abete">
                  {v.group_label && <span className="mr-1.5 font-mono text-larice">{v.group_label}</span>}
                  {nomi.get(v.exercise_id) ?? "Esercizio"}
                </p>
                <p className="font-mono text-xs text-roccia">
                  {v.sets ?? "-"} × {v.reps || "-"}
                  {v.rest_seconds != null && ` · Rec ${secondiInTesto(v.rest_seconds)}`}
                  {v.rir && ` · RIR ${v.rir}`}
                  {v.rpe && ` · RPE ${v.rpe}`}
                </p>
              </div>
              {serie.length === 0 ? (
                <p className="mt-2 text-sm text-roccia">Nessuna serie registrata.</p>
              ) : (
                <p className="mt-2 font-mono text-sm text-abete">
                  {serie.map((s) => (s.duration_seconds != null ? secondiInTesto(s.duration_seconds) : `${s.weight_kg ?? "-"}×${s.reps ?? "-"}`)).join("  ·  ")}
                </p>
              )}
              <div className="mt-1 flex flex-wrap gap-3 text-xs text-roccia">
                {c && <span className={c === "ok" ? "" : "text-larice"}>Ultima serie {TESTO_CONSIGLIO[c]}</span>}
                {migliore > 0 && <span>Massimale stimato {migliore} kg</span>}
              </div>
            </li>
          );
        })}
        {orfane.length > 0 && (
          <li className="rounded-xl border border-dashed border-dolomia p-4 text-sm text-roccia">
            Altre serie:{" "}
            {orfane.map((s) => `${nomi.get(s.exercise_id) ?? "Esercizio"} ${s.weight_kg ?? "-"}×${s.reps ?? "-"}`).join(", ")}
          </li>
        )}
      </ol>
    </div>
  );
}
