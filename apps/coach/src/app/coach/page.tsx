import Link from "next/link";
import { Suspense } from "react";
import { BottoneLink, Caricamento, Etichetta, Intestazione, Scheda, Vuoto } from "@/components/ui";
import { Scadenza, StatoAzioneForm } from "@/components/coach/azioni-cliente";
import { richiediCoach } from "@/lib/auth";
import { giorniFa, nomeCompleto } from "@/lib/domain/clienti";
import type { Azione } from "@/lib/tipi";

export const metadata = { title: "Home" };

export default function Home() {
  return (
    <>
      <Intestazione
        sopra="Pannello coach"
        titolo="Buongiorno"
        azioni={
          <>
            <BottoneLink href="/coach/clienti/nuovo">Aggiungi cliente</BottoneLink>
            <BottoneLink href="/coach/esercizi/nuovo" variante="secondario">
              Nuovo esercizio
            </BottoneLink>
          </>
        }
      />
      <Suspense fallback={<Caricamento righe={4} />}>
        <Cruscotto />
      </Suspense>
    </>
  );
}

async function Cruscotto() {
  const { supabase, coach } = await richiediCoach();
  const settimanaFa = giorniFa(7);
  const [{ count: attivi }, { count: esercizi }, { data: nuovi }, { data: azioni }, { count: daInvitare }] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("active", true),
    supabase.from("exercises").select("id", { count: "exact", head: true }).eq("coach_id", coach.id),
    supabase.from("clients").select("id, first_name, last_name, created_at").gte("created_at", settimanaFa).order("created_at", { ascending: false }).limit(5),
    supabase
      .from("client_actions")
      .select("*, clients(id, first_name, last_name), action_types(name, color)")
      .neq("status", "done")
      .order("due_date", { nullsFirst: false })
      .limit(10),
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("active", true).is("user_id", null),
  ]);

  type RigaAzione = Azione & {
    clients: { id: string; first_name: string; last_name: string } | null;
    action_types: { name: string; color: string } | null;
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="grid grid-cols-3 gap-3 lg:col-span-3">
        {[
          ["Clienti attivi", `${attivi ?? 0}`, `su ${coach.client_limit}`, "/coach/clienti"],
          ["Da invitare nell'app", `${daInvitare ?? 0}`, "senza account", "/coach/clienti"],
          ["Esercizi personali", `${esercizi ?? 0}`, "in libreria", "/coach/esercizi?origine=miei"],
        ].map(([nome, valore, sotto, href]) => (
          <Link key={nome} href={href} className="rounded-2xl border border-dolomia bg-carta p-5 hover:border-abete">
            <p className="eyebrow">{nome}</p>
            <p className="mt-2 font-display text-4xl font-bold text-abete">{valore}</p>
            <p className="text-sm text-roccia">{sotto}</p>
          </Link>
        ))}
      </div>

      <Scheda titolo="Azioni da fare" className="lg:col-span-2">
        {!azioni?.length ? (
          <p className="text-sm text-roccia">Niente in sospeso.</p>
        ) : (
          <ul className="divide-y divide-dolomia/60">
            {(azioni as RigaAzione[]).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <div className="min-w-40 flex-1">
                  <p className="font-medium text-abete">{a.title}</p>
                  {a.clients && (
                    <Link href={`/coach/clienti/${a.clients.id}`} className="text-roccia underline">
                      {nomeCompleto(a.clients)}
                    </Link>
                  )}
                </div>
                {a.action_types && <Etichetta colore={a.action_types.color}>{a.action_types.name}</Etichetta>}
                {a.amount != null && <span className="font-mono">{a.amount.toLocaleString("it-IT", { style: "currency", currency: "EUR" })}</span>}
                <Scadenza due={a.due_date} stato={a.status} />
                <StatoAzioneForm azione={a} />
              </li>
            ))}
          </ul>
        )}
      </Scheda>

      <Scheda titolo="Nuovi clienti">
        {!nuovi?.length ? (
          <p className="text-sm text-roccia">Nessun nuovo cliente negli ultimi 7 giorni.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {nuovi.map((c) => (
              <li key={c.id}>
                <Link href={`/coach/clienti/${c.id}`} className="font-medium text-abete underline">
                  {nomeCompleto(c)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Scheda>

      <div className="lg:col-span-3">
        <Vuoto titolo="Qui arriveranno chat, check e programmi in scadenza">
          Si accendono con le prossime fasi: allenamento, check e progressi, pagamenti.
        </Vuoto>
      </div>
    </div>
  );
}
