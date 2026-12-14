import Link from "next/link";
import { Suspense } from "react";
import { Caricamento, Scheda, Vuoto } from "@/components/ui";
import { richiediCliente } from "@/lib/auth";
import { storicoPesi, type Seduta } from "@/lib/allenamento-server";
import { dataBreve } from "@/lib/domain/clienti";

export const metadata = { title: "Storico allenamenti" };

export default function Storico() {
  return (
    <>
      <p className="eyebrow">
        <Link href="/cliente/allenamento">Allenamento</Link>
      </p>
      <h1 className="mb-5 font-display text-3xl text-abete">Storico</h1>
      <Suspense fallback={<Caricamento righe={5} />}>
        <Contenuto />
      </Suspense>
    </>
  );
}

async function Contenuto() {
  const { supabase, cliente } = await richiediCliente();
  const [{ data }, pesi] = await Promise.all([
    supabase.from("workout_sessions").select("*").eq("client_id", cliente.id).order("started_at", { ascending: false }).limit(60).returns<Seduta[]>(),
    storicoPesi(supabase, cliente.id),
  ]);
  const sedute = data ?? [];
  return (
    <div className="space-y-6">
      {sedute.length === 0 ? (
        <Vuoto titolo="Ancora nessun allenamento">Quando ne completi uno lo trovi qui, con tutte le serie.</Vuoto>
      ) : (
        <ul className="space-y-2">
          {sedute.map((s) => (
            <li key={s.id}>
              <Link
                href={s.completed_at ? `/cliente/allenamento/storico/${s.id}` : `/cliente/allenamento/seduta/${s.id}`}
                className="flex items-center justify-between rounded-xl border border-dolomia bg-carta px-4 py-3 text-sm"
              >
                <span className="font-medium text-abete">{s.workout_name || "Allenamento"}</span>
                <span className="font-mono text-xs text-roccia">{s.skipped ? "saltato" : s.completed_at ? dataBreve(s.started_at) : "in corso"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pesi.length > 0 && (
        <Scheda titolo="I tuoi carichi">
          <ul className="divide-y divide-dolomia text-sm">
            {pesi.map((e) => {
              const ultimo = e.punti.at(-1)!;
              const record = Math.max(0, ...e.punti.map((p) => p.stima ?? 0));
              return (
                <li key={e.id} className="py-2">
                  <p className="font-medium text-abete">{e.nome}</p>
                  <p className="font-mono text-xs text-roccia">
                    Ultimo {ultimo.kg} kg × {ultimo.reps} ({dataBreve(ultimo.data)}){record > 0 && ` · massimale stimato migliore ${record} kg`}
                  </p>
                </li>
              );
            })}
          </ul>
        </Scheda>
      )}
    </div>
  );
}
