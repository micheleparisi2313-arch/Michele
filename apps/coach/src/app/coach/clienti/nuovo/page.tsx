import { Suspense } from "react";
import { Caricamento, Intestazione, Scheda } from "@/components/ui";
import { FormCliente } from "@/components/coach/form-cliente";
import { richiediCoach } from "@/lib/auth";
import { creaCliente } from "@/lib/azioni/clienti";
import type { Tipologia } from "@/lib/tipi";

export const metadata = { title: "Nuovo cliente" };

export default function NuovoCliente() {
  return (
    <>
      <Intestazione sopra="Clienti" titolo="Aggiungi un cliente" sotto="I campi con l'asterisco sono obbligatori." />
      <Scheda className="max-w-3xl">
        <Suspense fallback={<Caricamento righe={5} />}>
          <Form />
        </Suspense>
      </Scheda>
    </>
  );
}

async function Form() {
  const { supabase } = await richiediCoach();
  const { data } = await supabase.from("client_types").select("id, name, color").order("name");
  return <FormCliente azione={creaCliente} tipologie={(data ?? []) as Tipologia[]} nuovo />;
}
