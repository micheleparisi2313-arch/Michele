import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AreaTesto, BottoneLink, Campo, Caricamento, Etichetta, Scheda, Vuoto, cx } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { AttivaCliente, InvitoCliente } from "@/components/coach/invito-cliente";
import { ElencoAzioni, NuovaAzione } from "@/components/coach/azioni-cliente";
import { AllenamentoCliente } from "@/components/coach/allenamento-cliente";
import { richiediCoach } from "@/lib/auth";
import { SESSI, SEZIONI_CLINICHE, etichetta } from "@/lib/domain/catalogo";
import { eta, nomeCompleto, iniziali } from "@/lib/domain/clienti";
import { creaEvento, eliminaEvento, eliminaFile, registraFile, salvaClinici, salvaNote } from "@/lib/azioni/clienti";
import { CaricaFile } from "@/components/carica-file";
import type { Azione, Cliente, Invito, Tipologia, TipoAzione } from "@/lib/tipi";

export const metadata = { title: "Scheda cliente" };

// Le schede sono le stesse del pannello di riferimento; quelle delle fasi successive mostrano quando arrivano.
const SCHEDE = [
  ["panoramica", "Panoramica", 0],
  ["allenamento", "Allenamento", 0],
  ["progressi", "Progressi", 3],
  ["questionari", "Questionari", 3],
  ["metriche", "Metriche", 3],
  ["nutrizione", "Nutrizione", 4],
  ["attivita", "Attività", 3],
  ["obiettivi", "Obiettivi", 3],
  ["prenotazioni", "Prenotazioni", 5],
  ["pacchetti", "Pacchetti", 5],
  ["clinici", "Dati clinici", 0],
  ["altro", "Altro", 0],
] as const;
type IdScheda = (typeof SCHEDE)[number][0];

export default function SchedaCliente({ params, searchParams }: PageProps<"/coach/clienti/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={6} />}>
      <Contenuto params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenuto({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const scheda = (SCHEDE.find(([k]) => k === sp.scheda)?.[0] ?? "panoramica") as IdScheda;
  const { supabase } = await richiediCoach();
  const [{ data: cliente }, { data: link }, { data: azioni }, { data: tipiAzione }, { data: inviti }] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).maybeSingle<Cliente>(),
    supabase.from("client_type_links").select("client_types(id, name, color)").eq("client_id", id),
    supabase.from("client_actions").select("*").eq("client_id", id).order("status").order("due_date", { nullsFirst: false }),
    supabase.from("action_types").select("id, name, color").order("name"),
    supabase.from("invites").select("*").eq("client_id", id).order("created_at", { ascending: false }),
  ]);
  if (!cliente) notFound();
  const tipologie = (link ?? []).map((l) => (l as unknown as { client_types: Tipologia }).client_types).filter(Boolean);
  const aperte = (azioni ?? []).filter((a) => a.status !== "done").length;

  return (
    <>
      <header className="mb-6 flex flex-wrap items-center gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-abete font-mono text-lg text-su-primario">{iniziali(cliente)}</span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow mb-1">
            <Link href="/coach/clienti">Clienti</Link> {!cliente.active && "· disattivato"}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-abete">{nomeCompleto(cliente)}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {tipologie.map((t) => (
              <Etichetta key={t.id} colore={t.color}>
                {t.name}
              </Etichetta>
            ))}
            {aperte > 0 && <Etichetta colore="var(--larice)">{aperte} azioni da fare</Etichetta>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <BottoneLink href={`/coach/clienti/${id}/modifica`} variante="secondario">
            Modifica
          </BottoneLink>
          <AttivaCliente clientId={id} attivo={cliente.active} />
        </div>
      </header>

      <nav className="-mx-1 mb-6 flex gap-1 overflow-x-auto border-b border-dolomia pb-px" aria-label="Schede cliente">
        {SCHEDE.map(([k, nome, fase]) => (
          <Link
            key={k}
            href={`/coach/clienti/${id}?scheda=${k}`}
            className={cx(
              "whitespace-nowrap rounded-t-lg px-3 py-2 text-sm",
              k === scheda ? "border-b-2 border-larice font-medium text-abete" : fase ? "text-roccia/70" : "text-roccia hover:text-abete",
            )}
          >
            {nome}
          </Link>
        ))}
      </nav>

      {scheda === "panoramica" && (
        <Panoramica cliente={cliente} azioni={(azioni ?? []) as Azione[]} tipi={(tipiAzione ?? []) as TipoAzione[]} inviti={(inviti ?? []) as Invito[]} />
      )}
      {scheda === "allenamento" && <AllenamentoCliente clientId={id} />}
      {scheda === "clinici" && <Clinici cliente={cliente} />}
      {scheda === "altro" && <Altro cliente={cliente} />}
      {SCHEDE.find(([k]) => k === scheda)![2] > 0 && (
        <Vuoto titolo={`${SCHEDE.find(([k]) => k === scheda)![1]}: arriva nella fase ${SCHEDE.find(([k]) => k === scheda)![2]}`}>
          Questa scheda si accende quando costruiamo la sua parte dell&apos;app.
        </Vuoto>
      )}
    </>
  );
}

function Dato({ nome, valore }: { nome: string; valore: React.ReactNode }) {
  return (
    <div>
      <dt className="eyebrow">{nome}</dt>
      <dd className="mt-1 font-mono text-lg text-abete">{valore || "–"}</dd>
    </div>
  );
}

function Panoramica({ cliente, azioni, tipi, inviti }: { cliente: Cliente; azioni: Azione[]; tipi: TipoAzione[]; inviti: Invito[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Scheda titolo="Profilo" className="lg:col-span-2">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Dato nome="Età" valore={`${eta(cliente.birth_date)} anni`} />
          <Dato nome="Altezza" valore={cliente.height_cm ? `${cliente.height_cm} cm` : null} />
          <Dato nome="Sesso" valore={etichetta(SESSI, cliente.sex)} />
          <Dato nome="Lingua" valore={cliente.language.toUpperCase()} />
        </dl>
        <div className="mt-5 grid gap-1 text-sm">
          <a href={`mailto:${cliente.email}`} className="text-abete underline">
            {cliente.email}
          </a>
          {cliente.phone && (
            <span className="flex gap-3">
              <a href={`tel:${cliente.phone}`} className="text-abete underline">
                {cliente.phone}
              </a>
              <a href={`https://wa.me/${cliente.phone.replace(/[^\d]/g, "")}`} className="text-abete underline" target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </span>
          )}
          {cliente.city && <span className="text-roccia">{[cliente.address, cliente.city].filter(Boolean).join(", ")}</span>}
        </div>
      </Scheda>
      <Scheda titolo="App del cliente">
        <InvitoCliente clientId={cliente.id} collegato={!!cliente.user_id} haInvito={inviti.length > 0} />
      </Scheda>
      <Scheda titolo="Azioni da fare" className="lg:col-span-3">
        <ElencoAzioni azioni={azioni} tipi={tipi} />
        <NuovaAzione clientId={cliente.id} tipi={tipi} />
      </Scheda>
    </div>
  );
}

function Clinici({ cliente }: { cliente: Cliente }) {
  return (
    <Scheda titolo="Anamnesi" className="max-w-3xl">
      <FormAzione azione={salvaClinici.bind(null, cliente.id)}>
        {Object.entries(SEZIONI_CLINICHE).map(([k, nome]) => (
          <AreaTesto key={k} etichetta={nome} nome={k} defaultValue={cliente.clinical?.[k] ?? ""} rows={3} />
        ))}
      </FormAzione>
    </Scheda>
  );
}

async function Altro({ cliente }: { cliente: Cliente }) {
  const { supabase } = await richiediCoach();
  const [{ data: eventi }, { data: file }] = await Promise.all([
    supabase.from("client_events").select("*").eq("client_id", cliente.id).order("event_date"),
    supabase.from("client_files").select("*").eq("client_id", cliente.id).order("created_at", { ascending: false }),
  ]);
  const firmati = file?.length
    ? (await supabase.storage.from("client-files").createSignedUrls(file.map((f) => f.storage_path), 3600)).data ?? []
    : [];
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Scheda titolo="Note sul cliente">
        <FormAzione azione={salvaNote.bind(null, cliente.id)}>
          <AreaTesto etichetta="Informazioni utili" nome="notes" defaultValue={cliente.notes} rows={6} />
        </FormAzione>
      </Scheda>
      <Scheda titolo="Eventi del cliente">
        {eventi?.length ? (
          <ul className="mb-4 divide-y divide-dolomia/60 text-sm">
            {eventi.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-3 py-2">
                <span>
                  <span className="font-medium text-abete">{e.title}</span>
                  <span className="block font-mono text-xs text-roccia">{new Date(`${e.event_date}T00:00:00`).toLocaleDateString("it-IT")}</span>
                  {e.note && <span className="block text-roccia">{e.note}</span>}
                </span>
                <form action={eliminaEvento}>
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="client_id" value={cliente.id} />
                  <button className="text-xs text-roccia underline hover:text-errore">Elimina</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-sm text-roccia">Gare, matrimoni, viaggi: segnali qui per programmare intorno.</p>
        )}
        <FormAzione azione={creaEvento.bind(null, cliente.id)} etichetta="Aggiungi evento" className="grid gap-3 sm:grid-cols-2">
          <Campo etichetta="Evento" nome="title" obbligatorio />
          <Campo etichetta="Data" nome="event_date" type="date" obbligatorio />
          <Campo etichetta="Nota" nome="note" className="sm:col-span-2" />
        </FormAzione>
      </Scheda>
      <Scheda titolo="File e documenti" className="lg:col-span-2">
        {file?.length ? (
          <ul className="mb-4 divide-y divide-dolomia/60 text-sm">
            {file.map((f, i) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2">
                <a href={firmati[i]?.signedUrl ?? "#"} target="_blank" rel="noreferrer" className="text-abete underline">
                  {f.name}
                </a>
                <form action={eliminaFile}>
                  <input type="hidden" name="id" value={f.id} />
                  <button className="text-xs text-roccia underline hover:text-errore">Elimina</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-sm text-roccia">Referti, analisi, certificati. Visibili solo a te.</p>
        )}
        <CaricaFile bucket="client-files" cartella={`${cliente.coach_id}/${cliente.id}`} registra={registraFile.bind(null, cliente.id)} />
      </Scheda>
    </div>
  );
}
