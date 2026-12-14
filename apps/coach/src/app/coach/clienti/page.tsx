import Link from "next/link";
import { Suspense } from "react";
import { BottoneLink, Caricamento, Etichetta, INPUT, Intestazione, Vuoto } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import { nomeCompleto, iniziali } from "@/lib/domain/clienti";
import type { Cliente, Tipologia } from "@/lib/tipi";

export const metadata = { title: "Clienti" };

export default function Clienti({ searchParams }: PageProps<"/coach/clienti">) {
  return (
    <>
      <Intestazione
        titolo="Clienti"
        azioni={
          <>
            <BottoneLink href="/coach/impostazioni#tipologie" variante="secondario">
              Tipologie e azioni
            </BottoneLink>
            <BottoneLink href="/coach/clienti/nuovo">Aggiungi cliente</BottoneLink>
          </>
        }
      />
      <Suspense fallback={<Caricamento righe={6} />}>
        <Elenco searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type Riga = Cliente & {
  client_type_links: { client_types: Tipologia | null }[];
  client_actions: { status: string }[];
  invites: { accepted_at: string | null }[];
};

async function Elenco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const tipo = typeof sp.tipo === "string" ? sp.tipo : "";
  const stato = sp.stato === "disattivati" ? "disattivati" : "attivi";
  const { supabase, coach } = await richiediCoach();

  let query = supabase
    .from("clients")
    .select("*, client_type_links(client_types(id, name, color)), client_actions(status), invites(accepted_at)")
    .eq("active", stato === "attivi")
    .order("first_name");
  if (q) {
    const s = q.replace(/[%,()]/g, " ");
    query = query.or(`first_name.ilike.%${s}%,last_name.ilike.%${s}%,email.ilike.%${s}%`);
  }
  const [{ data }, { data: tipologie }, { count: attivi }] = await Promise.all([
    query,
    supabase.from("client_types").select("id, name, color").order("name"),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("active", true),
  ]);
  let righe = (data ?? []) as Riga[];
  if (tipo) righe = righe.filter((r) => r.client_type_links.some((l) => l.client_types?.id === tipo));

  return (
    <>
      <form className="mb-5 flex flex-wrap items-center gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Cerca per nome o email" className={`${INPUT} max-w-xs`} aria-label="Cerca cliente" />
        <select name="tipo" defaultValue={tipo} className={`${INPUT} w-auto`} aria-label="Tipologia">
          <option value="">Tutte le tipologie</option>
          {(tipologie ?? []).map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select name="stato" defaultValue={stato} className={`${INPUT} w-auto`} aria-label="Stato">
          <option value="attivi">Attivi</option>
          <option value="disattivati">Disattivati</option>
        </select>
        <button className="h-10 rounded-lg bg-morbido px-4 text-sm font-medium text-abete">Filtra</button>
        <span className="ml-auto font-mono text-xs text-roccia">
          {attivi ?? 0} / {coach.client_limit} attivi
        </span>
      </form>

      {righe.length === 0 ? (
        <Vuoto
          titolo={q || tipo ? "Nessun cliente trovato" : "Ancora nessun cliente"}
          azione={!q && !tipo ? <BottoneLink href="/coach/clienti/nuovo">Aggiungi il primo</BottoneLink> : undefined}
        >
          {q || tipo ? "Prova a cambiare i filtri." : "Aggiungi un cliente e mandagli l'invito per l'app."}
        </Vuoto>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-dolomia bg-carta">
          <table className="w-full text-left text-sm">
            <thead className="eyebrow border-b border-dolomia">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Tipologie</th>
                <th className="px-4 py-3 font-medium">Azioni aperte</th>
                <th className="px-4 py-3 font-medium">App</th>
              </tr>
            </thead>
            <tbody>
              {righe.map((c) => {
                const aperte = c.client_actions.filter((a) => a.status !== "done").length;
                const app = c.user_id ? "Collegato" : c.invites.length ? "Invitato" : "Da invitare";
                return (
                  <tr key={c.id} className="border-b border-dolomia/60 last:border-0 hover:bg-morbido/60">
                    <td className="px-4 py-3">
                      <Link href={`/coach/clienti/${c.id}`} className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-full bg-abete font-mono text-xs text-su-primario">{iniziali(c)}</span>
                        <span>
                          <span className="block font-medium text-abete">{nomeCompleto(c)}</span>
                          <span className="block text-xs text-roccia">{c.email}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.client_type_links.map((l) =>
                          l.client_types ? (
                            <Etichetta key={l.client_types.id} colore={l.client_types.color}>
                              {l.client_types.name}
                            </Etichetta>
                          ) : null,
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono">{aperte || "–"}</td>
                    <td className="px-4 py-3 text-roccia">{app}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
