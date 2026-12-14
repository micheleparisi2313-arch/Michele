import { Suspense } from "react";
import { Campo, Caricamento, Etichetta, Interruttore, Intestazione, Scheda } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { richiediCoach } from "@/lib/auth";
import {
  creaTipoAzione,
  creaTipologia,
  eliminaTipoAzione,
  eliminaTipologia,
  salvaGenerali,
  salvaPreferenzeEsercizi,
} from "@/lib/azioni/impostazioni";
import type { StatoForm } from "@/lib/form";

export const metadata = { title: "Impostazioni" };

export default function Impostazioni() {
  return (
    <>
      <Intestazione titolo="Impostazioni" />
      <Suspense fallback={<Caricamento righe={5} />}>
        <Contenuto />
      </Suspense>
    </>
  );
}

async function Contenuto() {
  const { supabase, coach } = await richiediCoach();
  const [{ data: tipologie }, { data: tipiAzione }] = await Promise.all([
    supabase.from("client_types").select("id, name, color").order("name"),
    supabase.from("action_types").select("id, name, color").order("name"),
  ]);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Scheda titolo="Generali">
        <FormAzione azione={salvaGenerali}>
          <Campo etichetta="Nome visibile ai clienti" nome="display_name" defaultValue={coach.display_name} obbligatorio />
          <Campo etichetta="Nome dell'attività" nome="business_name" defaultValue={coach.business_name} />
        </FormAzione>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-dolomia pt-4 text-sm">
          <div>
            <dt className="eyebrow">Codice di trasferimento</dt>
            <dd className="mt-1 font-mono text-lg text-abete">{coach.transfer_code}</dd>
          </div>
          <div>
            <dt className="eyebrow">Clienti attivi massimi</dt>
            <dd className="mt-1 font-mono text-lg text-abete">{coach.client_limit}</dd>
          </div>
        </dl>
      </Scheda>

      <Scheda titolo="Libreria esercizi">
        <FormAzione azione={salvaPreferenzeEsercizi}>
          <Interruttore
            etichetta="Nascondi gli esercizi di base"
            nome="hide_base_exercises"
            defaultChecked={coach.hide_base_exercises}
            aiuto="In libreria vedi solo i tuoi esercizi personali."
          />
        </FormAzione>
      </Scheda>

      <div id="tipologie">
        <ListaEtichette
          titolo="Tipologie di clienti"
          descrizione="Etichette per raggruppare i clienti, es. Online, In presenza, Gara."
          voci={tipologie ?? []}
          crea={creaTipologia}
          elimina={eliminaTipologia}
          coloreBase="#1e3a2f"
        />
      </div>
      <ListaEtichette
        titolo="Azioni"
        descrizione="Le cose da fare che assegni ai clienti, es. Check-in settimanale, Fai pagare."
        voci={tipiAzione ?? []}
        crea={creaTipoAzione}
        elimina={eliminaTipoAzione}
        coloreBase="#c2701c"
      />
    </div>
  );
}

function ListaEtichette({
  titolo,
  descrizione,
  voci,
  crea,
  elimina,
  coloreBase,
}: {
  titolo: string;
  descrizione: string;
  voci: { id: string; name: string; color: string }[];
  crea: (s: StatoForm, fd: FormData) => Promise<StatoForm>;
  elimina: (fd: FormData) => Promise<void>;
  coloreBase: string;
}) {
  return (
    <Scheda titolo={titolo}>
      <p className="mb-4 text-sm text-roccia">{descrizione}</p>
      {voci.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2">
          {voci.map((v) => (
            <li key={v.id} className="flex items-center gap-1">
              <Etichetta colore={v.color}>{v.name}</Etichetta>
              <form action={elimina}>
                <input type="hidden" name="id" value={v.id} />
                <button className="px-1 text-xs text-roccia hover:text-errore" aria-label={`Elimina ${v.name}`}>
                  ×
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <FormAzione azione={crea} etichetta="Aggiungi" className="flex flex-wrap items-end gap-3">
        <Campo etichetta="Nome" nome="name" obbligatorio className="min-w-48 flex-1" />
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-abete">Colore</span>
          <input type="color" name="color" defaultValue={coloreBase} className="h-10 w-14 rounded-lg border border-dolomia bg-carta" />
        </label>
      </FormAzione>
    </Scheda>
  );
}
