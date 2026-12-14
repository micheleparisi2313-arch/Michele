import Link from "next/link";
import { Suspense } from "react";
import { BottoneLink, Caricamento, Etichetta, INPUT, Intestazione, Vuoto } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import { ATTREZZATURE, GRUPPI_MUSCOLARI, PATTERN, TIPI_MOVIMENTO, etichetta } from "@/lib/domain/catalogo";
import type { Esercizio } from "@/lib/tipi";

export const metadata = { title: "Libreria esercizi" };

export default function Libreria({ searchParams }: PageProps<"/coach/esercizi">) {
  return (
    <>
      <Intestazione titolo="Libreria esercizi" azioni={<BottoneLink href="/coach/esercizi/nuovo">Aggiungi esercizio</BottoneLink>} />
      <Suspense fallback={<Caricamento righe={8} />}>
        <Elenco searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const s = (v: unknown) => (typeof v === "string" ? v : "");

async function Elenco({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const f = { q: s(sp.q).trim(), gruppo: s(sp.gruppo), attrezzo: s(sp.attrezzo), tipo: s(sp.tipo), pattern: s(sp.pattern), origine: s(sp.origine), video: s(sp.video) };
  const { supabase, coach } = await richiediCoach();

  let q = supabase
    .from("exercises")
    .select("id, coach_id, name, movement_type, equipment, pattern, exercise_muscles(muscle_group, volume), exercise_assets(id)")
    .order("name");
  if (f.q) q = q.ilike("name", `%${f.q.replace(/[%_]/g, "")}%`);
  if (f.attrezzo) q = q.eq("equipment", f.attrezzo);
  if (f.tipo) q = q.eq("movement_type", f.tipo);
  if (f.pattern) q = q.eq("pattern", f.pattern);
  if (f.origine === "miei" || coach.hide_base_exercises) q = q.eq("coach_id", coach.id);
  else if (f.origine === "base") q = q.is("coach_id", null);
  const { data } = await q;

  let righe = (data ?? []) as (Esercizio & { exercise_assets: { id: string }[] })[];
  if (f.gruppo) righe = righe.filter((e) => e.exercise_muscles.some((m) => m.muscle_group === f.gruppo && m.volume === 1));
  if (f.video === "1") righe = righe.filter((e) => e.exercise_assets.length > 0);

  const filtro = (nome: string, valore: string, opzioni: Record<string, string>, vuota: string) => (
    <select name={nome} defaultValue={valore} className={`${INPUT} w-auto`} aria-label={vuota}>
      <option value="">{vuota}</option>
      {Object.entries(opzioni).map(([k, v]) => (
        <option key={k} value={k}>
          {v}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <form className="mb-5 flex flex-wrap items-center gap-2" role="search">
        <input name="q" defaultValue={f.q} placeholder="Cerca esercizio" className={`${INPUT} max-w-xs`} aria-label="Cerca esercizio" />
        {filtro("gruppo", f.gruppo, GRUPPI_MUSCOLARI, "Gruppo muscolare")}
        {filtro("attrezzo", f.attrezzo, ATTREZZATURE, "Attrezzatura")}
        {filtro("tipo", f.tipo, TIPI_MOVIMENTO, "Tipo di movimento")}
        {filtro("pattern", f.pattern, PATTERN, "Pattern")}
        {!coach.hide_base_exercises && filtro("origine", f.origine, { miei: "Creati da me", base: "Libreria di base" }, "Tutti")}
        <label className="flex items-center gap-2 px-2 text-sm">
          <input type="checkbox" name="video" value="1" defaultChecked={f.video === "1"} className="accent-[var(--abete)]" />
          Con video
        </label>
        <button className="h-10 rounded-lg bg-morbido px-4 text-sm font-medium text-abete">Filtra</button>
        <span className="ml-auto font-mono text-xs text-roccia">{righe.length} esercizi</span>
      </form>
      {righe.length === 0 ? (
        <Vuoto titolo="Nessun esercizio trovato">Cambia i filtri oppure crea un esercizio personale.</Vuoto>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {righe.map((e) => {
            const principale = e.exercise_muscles.find((m) => m.volume === 1)?.muscle_group;
            return (
              <li key={e.id}>
                <Link href={`/coach/esercizi/${e.id}`} className="block h-full rounded-xl border border-dolomia bg-carta p-4 hover:border-abete">
                  <p className="font-medium text-abete">{e.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-roccia">
                    {principale && <Etichetta>{etichetta(GRUPPI_MUSCOLARI, principale)}</Etichetta>}
                    <span>{etichetta(ATTREZZATURE, e.equipment)}</span>
                    {e.exercise_assets.length > 0 && <span className="text-larice">▶ video</span>}
                    {e.coach_id && <span className="ml-auto font-mono">mio</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
