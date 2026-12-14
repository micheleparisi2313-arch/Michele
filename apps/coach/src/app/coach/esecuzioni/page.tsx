import Link from "next/link";
import { Suspense } from "react";
import { AreaTesto, Caricamento, Intestazione, Vuoto, cx } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { richiediCoach } from "@/lib/auth";
import { rispondiEsecuzione } from "@/lib/azioni/allenamento";
import { dataBreve, nomeCompleto } from "@/lib/domain/clienti";

export const metadata = { title: "Esecuzioni" };

export default function Esecuzioni({ searchParams }: PageProps<"/coach/esecuzioni">) {
  return (
    <>
      <Intestazione titolo="Esecuzioni" sotto="I video di tecnica che i clienti ti mandano dall'allenamento. Guardali e lascia un consiglio: il cliente lo legge nell'app." />
      <Suspense fallback={<Caricamento righe={6} />}>
        <Elenco searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type Riga = {
  id: string;
  storage_path: string;
  note: string;
  coach_feedback: string;
  seen_at: string | null;
  created_at: string;
  clients: { id: string; first_name: string; last_name: string };
  exercises: { name: string } | null;
};

async function Elenco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const nuove = sp.vista !== "tutte";
  const { supabase } = await richiediCoach();
  let q = supabase
    .from("executions")
    .select("id, storage_path, note, coach_feedback, seen_at, created_at, clients(id, first_name, last_name), exercises(name)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (nuove) q = q.is("seen_at", null);
  const { data } = await q;
  const righe = (data ?? []) as unknown as Riga[];
  const firmati = righe.length ? ((await supabase.storage.from("executions").createSignedUrls(righe.map((r) => r.storage_path), 3600)).data ?? []) : [];

  return (
    <>
      <div className="mb-5 flex gap-2">
        {[
          ["nuove", "Nuove"],
          ["tutte", "Tutte"],
        ].map(([v, n]) => (
          <Link
            key={v}
            href={v === "tutte" ? "/coach/esecuzioni?vista=tutte" : "/coach/esecuzioni"}
            className={cx("rounded-full px-4 py-1.5 text-sm", (v === "tutte") !== nuove ? "bg-abete text-neve" : "bg-morbido text-abete")}
          >
            {n}
          </Link>
        ))}
      </div>
      {righe.length === 0 ? (
        <Vuoto titolo={nuove ? "Nessun video nuovo" : "Ancora nessun video"}>I clienti possono inviarli da ogni esercizio durante l&apos;allenamento.</Vuoto>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {righe.map((r) => {
            const url = firmati.find((f) => f.path === r.storage_path)?.signedUrl;
            return (
              <li key={r.id} className="rounded-xl border border-dolomia bg-carta p-4">
                <p className="font-medium text-abete">
                  <Link href={`/coach/clienti/${r.clients.id}?scheda=allenamento`}>{nomeCompleto(r.clients)}</Link>
                  <span className="text-roccia"> · {r.exercises?.name ?? "Esercizio"}</span>
                </p>
                <p className="mb-3 font-mono text-xs text-roccia">{dataBreve(r.created_at)}</p>
                {url ? <video src={url} controls preload="metadata" className="mb-3 aspect-video w-full rounded-lg bg-black" /> : <p className="text-sm text-roccia">Video non disponibile.</p>}
                {r.note && <p className="mb-3 text-sm text-abete">“{r.note}”</p>}
                <FormAzione azione={rispondiEsecuzione.bind(null, r.id)} etichetta={r.seen_at ? "Aggiorna" : "Invia e segna visto"} variante="secondario">
                  <AreaTesto etichetta="Il tuo consiglio" nome="coach_feedback" rows={2} defaultValue={r.coach_feedback} />
                </FormAzione>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
