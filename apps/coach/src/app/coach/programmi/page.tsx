import Link from "next/link";
import { Suspense } from "react";
import { BottoneLink, Caricamento, Etichetta, INPUT, Intestazione, Vuoto, cx } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import { LIVELLI, TIPOLOGIE_PROGRAMMA } from "@/lib/domain/programmi";

export const metadata = { title: "Programmi" };

type Riga = {
  id: string;
  name: string;
  level: keyof typeof LIVELLI;
  kind: keyof typeof TIPOLOGIE_PROGRAMMA;
  folder: string | null;
  is_template: boolean;
  updated_at: string;
  program_weeks: { id: string }[];
  workouts: { id: string }[];
};

export default function Programmi({ searchParams }: PageProps<"/coach/programmi">) {
  return (
    <>
      <Intestazione
        titolo="Programmi"
        sotto="La tua libreria di programmi e modelli. Da qui li costruisci e li assegni ai clienti: ognuno riceve una copia tutta sua."
        azioni={<BottoneLink href="/coach/programmi/nuovo">Nuovo programma</BottoneLink>}
      />
      <Suspense fallback={<Caricamento righe={6} />}>
        <Elenco searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const s = (v: unknown) => (typeof v === "string" ? v : "");

async function Elenco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const vista = s(sp.vista) === "modelli" ? "modelli" : "tutti";
  const cartella = s(sp.cartella);
  const q = s(sp.q).trim();
  const { supabase } = await richiediCoach();

  let query = supabase
    .from("programs")
    .select("id, name, level, kind, folder, is_template, updated_at, program_weeks(id), workouts(id)")
    .is("client_id", null)
    .order("updated_at", { ascending: false });
  if (vista === "modelli") query = query.eq("is_template", true);
  if (q) query = query.ilike("name", `%${q.replace(/[%_]/g, "")}%`);
  const { data } = await query;
  const tutti = (data ?? []) as Riga[];
  const cartelle = [...new Set(tutti.map((p) => p.folder).filter((f): f is string => !!f))].sort();
  const righe = cartella ? tutti.filter((p) => p.folder === cartella) : tutti;

  const link = (v: string, c = "") => `/coach/programmi?${new URLSearchParams({ ...(v !== "tutti" && { vista: v }), ...(c && { cartella: c }), ...(q && { q }) })}`;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(["tutti", "modelli"] as const).map((v) => (
          <Link
            key={v}
            href={link(v, cartella)}
            className={cx("rounded-full px-4 py-1.5 text-sm", vista === v ? "bg-abete text-neve" : "bg-morbido text-abete")}
          >
            {v === "tutti" ? "Tutti i programmi" : "Solo modelli"}
          </Link>
        ))}
        <form role="search" className="ml-auto">
          {vista === "modelli" && <input type="hidden" name="vista" value="modelli" />}
          <input name="q" defaultValue={q} placeholder="Cerca programma" aria-label="Cerca programma" className={cx(INPUT, "w-56")} />
        </form>
      </div>
      {cartelle.length > 0 && (
        <nav className="mb-5 flex flex-wrap gap-2 text-sm" aria-label="Cartelle">
          <Link href={link(vista)} className={cx("rounded-lg border px-3 py-1", !cartella ? "border-abete text-abete" : "border-dolomia text-roccia")}>
            Tutte le cartelle
          </Link>
          {cartelle.map((c) => (
            <Link key={c} href={link(vista, c)} className={cx("rounded-lg border px-3 py-1", cartella === c ? "border-abete text-abete" : "border-dolomia text-roccia")}>
              {c}
            </Link>
          ))}
        </nav>
      )}
      {righe.length === 0 ? (
        <Vuoto titolo="Nessun programma qui" azione={<BottoneLink href="/coach/programmi/nuovo">Crea il primo</BottoneLink>}>
          Costruisci un programma una volta, poi assegnalo a tutti i clienti che vuoi.
        </Vuoto>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {righe.map((p) => (
            <li key={p.id}>
              <Link href={`/coach/programmi/${p.id}`} className="block h-full rounded-xl border border-dolomia bg-carta p-4 hover:border-abete">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {p.is_template && <Etichetta colore="var(--larice)">Modello</Etichetta>}
                  {p.folder && <Etichetta>{p.folder}</Etichetta>}
                </div>
                <p className="font-medium text-abete">{p.name}</p>
                <p className="mt-1 text-sm text-roccia">
                  {LIVELLI[p.level]} · {TIPOLOGIE_PROGRAMMA[p.kind]}
                </p>
                <p className="mt-3 font-mono text-xs text-roccia">
                  {p.program_weeks.length} sett. · {p.workouts.length} workout
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
