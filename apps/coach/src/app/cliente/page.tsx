import { Suspense } from "react";
import { Caricamento, Scheda } from "@/components/ui";
import { richiediCliente } from "@/lib/auth";

export const metadata = { title: "Oggi" };

export default function Oggi() {
  return (
    <Suspense fallback={<Caricamento righe={3} />}>
      <Contenuto />
    </Suspense>
  );
}

async function Contenuto() {
  const { cliente, coach } = await richiediCliente();
  return (
    <>
      <h1 className="font-display text-4xl font-bold leading-tight text-abete">Ciao {cliente.first_name}</h1>
      <p className="mt-1 text-roccia">Sei nello spazio di {coach?.display_name || "il tuo coach"}.</p>
      <div className="mt-6 space-y-4">
        <Scheda titolo="Il tuo programma">
          <p className="text-sm text-roccia">
            Qui troverai l&apos;allenamento del giorno, i video degli esercizi e dove segnare i carichi. Il tuo coach lo sta preparando.
          </p>
        </Scheda>
        <Scheda titolo="Un consiglio">
          <p className="text-sm text-roccia">Aggiungi l&apos;app alla schermata Home del telefono: dal browser tocca Condividi e poi &quot;Aggiungi a Home&quot;.</p>
        </Scheda>
      </div>
    </>
  );
}
