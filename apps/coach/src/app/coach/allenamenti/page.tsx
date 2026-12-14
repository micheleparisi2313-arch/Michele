import Link from "next/link";
import { Suspense } from "react";
import { Caricamento, Etichetta, Intestazione, Vuoto, cx } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import type { Seduta } from "@/lib/allenamento-server";
import { dataBreve, nomeCompleto } from "@/lib/domain/clienti";
import { GIORNI } from "@/lib/domain/programmi";

export const metadata = { title: "Allenamenti completati" };

export default function Allenamenti({ searchParams }: PageProps<"/coach/allenamenti">) {
  return (
    <>
      <Intestazione titolo="Allenamenti completati" sotto="Le sedute dei tuoi clienti, dalla più recente. Apri il dettaglio per vedere carichi e ripetizioni reali." />
      <Suspense fallback={<Caricamento righe={8} />}>
        <Elenco searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Elenco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const soloNuovi = sp.vista !== "tutti";
  const { supabase } = await richiediCoach();
  let q = supabase
    .from("workout_sessions")
    .select("*, clients(id, first_name, last_name)")
    .not("completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(100);
  if (soloNuovi) q = q.is("seen_by_coach_at", null);
  const { data } = await q;
  const righe = (data ?? []) as (Seduta & { clients: { id: string; first_name: string; last_name: string } })[];

  return (
    <>
      <div className="mb-5 flex gap-2">
        {[
          ["nuovi", "Da vedere"],
          ["tutti", "Tutti"],
        ].map(([v, n]) => (
          <Link
            key={v}
            href={v === "tutti" ? "/coach/allenamenti?vista=tutti" : "/coach/allenamenti"}
            className={cx("rounded-full px-4 py-1.5 text-sm", (v === "tutti") !== soloNuovi ? "bg-abete text-neve" : "bg-morbido text-abete")}
          >
            {n}
          </Link>
        ))}
      </div>
      {righe.length === 0 ? (
        <Vuoto titolo={soloNuovi ? "Hai visto tutto" : "Ancora nessun allenamento"}>Le nuove sedute dei clienti compaiono qui.</Vuoto>
      ) : (
        <ul className="divide-y divide-dolomia rounded-xl border border-dolomia bg-carta">
          {righe.map((s) => (
            <li key={s.id}>
              <Link href={`/coach/allenamenti/${s.id}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-morbido">
                <span>
                  <span className="font-medium text-abete">{nomeCompleto(s.clients)}</span>
                  <span className="text-roccia">
                    {" "}
                    · {s.workout_name || "Allenamento"}
                    {s.week_position && ` · sett. ${s.week_position}`}
                    {s.day && ` · ${GIORNI[s.day]}`}
                  </span>
                </span>
                <span className="flex items-center gap-2 font-mono text-xs text-roccia">
                  {s.skipped && <Etichetta colore="var(--larice)">Saltato</Etichetta>}
                  {s.perceived_difficulty && <span>Difficoltà {s.perceived_difficulty}/10</span>}
                  {!s.seen_by_coach_at && <span className="size-2 rounded-full bg-larice" aria-label="Da vedere" />}
                  {dataBreve(s.completed_at)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
