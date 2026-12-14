import { Intestazione, Scheda } from "@/components/ui";
import { FormEsercizio } from "@/components/coach/form-esercizio";
import { creaEsercizio } from "@/lib/azioni/esercizi";

export const metadata = { title: "Nuovo esercizio" };

export default function NuovoEsercizio() {
  return (
    <>
      <Intestazione sopra="Libreria esercizi" titolo="Nuovo esercizio" sotto="Dopo averlo creato puoi aggiungere video e alternative." />
      <Scheda className="max-w-3xl">
        <FormEsercizio azione={creaEsercizio} />
      </Scheda>
    </>
  );
}
