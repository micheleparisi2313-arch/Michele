"use client";
import { useActionState } from "react";
import { Avviso, Campo, Interruttore, Selezione } from "@/components/ui";
import { InviaForm } from "@/components/form-azione";
import { assegnaProgramma } from "@/lib/azioni/programmi";

export function AssegnaProgramma({
  programId,
  nome,
  clienti,
  oggi,
  clienteFisso,
  programmi = [],
}: {
  programId?: string;
  nome?: string;
  clienti: [string, string][];
  oggi: string;
  clienteFisso?: string;
  programmi?: [string, string][];
}) {
  const [stato, esegui] = useActionState(assegnaProgramma, undefined);
  return (
    <form action={esegui} className="space-y-4">
      {programId ? (
        <input type="hidden" name="program_id" value={programId} />
      ) : (
        <Selezione etichetta="Programma" nome="program_id" obbligatorio vuota="Scegli dalla libreria" opzioni={programmi} />
      )}
      {clienteFisso ? (
        <input type="hidden" name="client_id" value={clienteFisso} />
      ) : (
        <Selezione etichetta="Cliente" nome="client_id" obbligatorio vuota="Scegli un cliente" opzioni={clienti} />
      )}
      <Campo etichetta="Nome per il cliente" nome="name" defaultValue={nome} aiuto="Lascia vuoto per tenere il nome del programma." />
      <Campo etichetta="Data di inizio" nome="start_date" type="date" obbligatorio defaultValue={oggi} />
      <Interruttore etichetta="Chiudi il programma attivo" nome="chiudi_precedente" defaultChecked aiuto="Il programma in corso del cliente passa a concluso." />
      <Avviso>{stato?.errore}</Avviso>
      <InviaForm>Assegna</InviaForm>
    </form>
  );
}
