import Link from "next/link";
import { Suspense } from "react";
import { Caricamento, Scheda, Vuoto, cx } from "@/components/ui";
import { ProssimoWorkout } from "@/components/cliente/prossimo-workout";
import { richiediCliente } from "@/lib/auth";
import { programmaInCorso } from "@/lib/allenamento-server";
import { GIORNI, contaWorkout, prossimoWorkout } from "@/lib/domain/programmi";

export const metadata = { title: "Allenamento" };

export default function Allenamento() {
  return (
    <Suspense fallback={<Caricamento righe={4} />}>
      <Contenuto />
    </Suspense>
  );
}

async function Contenuto() {
  const { supabase, cliente } = await richiediCliente();
  const dati = await programmaInCorso(supabase, cliente.id);
  if (!dati)
    return (
      <>
        <h1 className="mb-4 font-display text-3xl text-abete">Allenamento</h1>
        <Vuoto titolo="Nessun programma attivo">Il tuo coach te lo assegnerà a breve: lo troverai qui.</Vuoto>
        <Link href="/cliente/allenamento/storico" className="mt-4 block text-sm font-medium text-abete">
          Vedi lo storico degli allenamenti →
        </Link>
      </>
    );
  const { programma, struttura, sedute, fatti } = dati;
  const prossimo = prossimoWorkout(struttura, fatti);
  const aperte = new Set(sedute.filter((s) => !s.completed_at && !s.skipped).map((s) => s.workout_id));
  const saltati = new Set(sedute.filter((s) => s.skipped).map((s) => s.workout_id));
  const totale = contaWorkout(struttura);

  return (
    <>
      <p className="eyebrow">Programma in corso</p>
      <h1 className="mb-1 font-display text-3xl text-abete">{programma.name}</h1>
      <p className="mb-5 font-mono text-xs text-roccia">
        {fatti.size} di {totale} allenamenti
      </p>
      {prossimo ? (
        <ProssimoWorkout week={prossimo.week} workout={prossimo.workout} inCorso={aperte.has(prossimo.workout.id)} />
      ) : (
        <Vuoto titolo="Programma completato">Grande lavoro. Il tuo coach preparerà il prossimo passo.</Vuoto>
      )}
      {programma.description && (
        <Scheda titolo="Dal tuo coach" className="mt-4">
          <p className="whitespace-pre-line text-sm text-abete">{programma.description}</p>
        </Scheda>
      )}
      <div className="mt-6 space-y-4">
        {struttura.weeks.map((w) => (
          <section key={w.id}>
            <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-roccia">Settimana {w.position}</h2>
            <ul className="space-y-2">
              {w.workouts.map((wo) => {
                const fatto = fatti.has(wo.id);
                return (
                  <li key={wo.id} className={cx("flex items-center justify-between rounded-xl border px-4 py-3 text-sm", fatto ? "border-dolomia bg-morbido" : "border-dolomia bg-carta")}>
                    <span>
                      <span className="text-roccia">{GIORNI[wo.day]} · </span>
                      <span className="font-medium text-abete">{wo.name || "Allenamento"}</span>
                    </span>
                    <span className="font-mono text-xs text-roccia">{fatto ? (saltati.has(wo.id) ? "saltato" : "fatto ✓") : aperte.has(wo.id) ? "in corso" : ""}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <Link href="/cliente/allenamento/storico" className="mt-6 block text-sm font-medium text-abete">
        Storico e massimali →
      </Link>
    </>
  );
}
