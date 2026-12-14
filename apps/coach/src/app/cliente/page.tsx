import { Suspense } from "react";
import { Caricamento, Scheda } from "@/components/ui";
import { richiediCliente } from "@/lib/auth";
import { ProssimoWorkout } from "@/components/cliente/prossimo-workout";
import { programmaInCorso } from "@/lib/allenamento-server";
import { prossimoWorkout } from "@/lib/domain/programmi";

export const metadata = { title: "Oggi" };

export default function Oggi() {
  return (
    <Suspense fallback={<Caricamento righe={3} />}>
      <Contenuto />
    </Suspense>
  );
}

async function Contenuto() {
  const { supabase, cliente, coach } = await richiediCliente();
  const dati = await programmaInCorso(supabase, cliente.id);
  const prossimo = dati ? prossimoWorkout(dati.struttura, dati.fatti) : null;
  const aperta = dati?.sedute.find((s) => !s.completed_at && !s.skipped && s.workout_id === prossimo?.workout.id);
  return (
    <>
      <h1 className="font-display text-4xl font-bold leading-tight text-abete">Ciao {cliente.first_name}</h1>
      <p className="mt-1 text-roccia">Sei nello spazio di {coach?.display_name || "il tuo coach"}.</p>
      <div className="mt-6 space-y-4">
        {prossimo ? (
          <ProssimoWorkout week={prossimo.week} workout={prossimo.workout} inCorso={!!aperta} />
        ) : (
          <Scheda titolo="Il tuo programma">
            <p className="text-sm text-roccia">
              {dati
                ? "Hai completato tutti gli allenamenti del programma. Il tuo coach preparerà il prossimo passo."
                : "Qui troverai l'allenamento del giorno, i video degli esercizi e dove segnare i carichi. Il tuo coach lo sta preparando."}
            </p>
          </Scheda>
        )}
        <Scheda titolo="Un consiglio">
          <p className="text-sm text-roccia">Aggiungi l&apos;app alla schermata Home del telefono: dal browser tocca Condividi e poi &quot;Aggiungi a Home&quot;.</p>
        </Scheda>
      </div>
    </>
  );
}
