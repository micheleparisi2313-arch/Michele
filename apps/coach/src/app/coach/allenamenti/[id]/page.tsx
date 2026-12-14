import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Bottone, Caricamento } from "@/components/ui";
import { DettaglioSeduta } from "@/components/allenamento/dettaglio-seduta";
import { richiediCoach } from "@/lib/auth";
import { caricaSeduta } from "@/lib/allenamento-server";
import { segnaSedutaVista } from "@/lib/azioni/allenamento";
import { nomeCompleto } from "@/lib/domain/clienti";

export const metadata = { title: "Dettaglio allenamento" };

export default function DettaglioAllenamento({ params }: PageProps<"/coach/allenamenti/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={6} />}>
      <Contenuto params={params} />
    </Suspense>
  );
}

async function Contenuto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await richiediCoach();
  const d = await caricaSeduta(supabase, id);
  if (!d) notFound();
  const { data: cliente } = await supabase.from("clients").select("id, first_name, last_name").eq("id", d.seduta.client_id).single();
  return (
    <div className="max-w-3xl">
      <p className="eyebrow mb-2">
        <Link href="/coach/allenamenti">Allenamenti completati</Link>
        {cliente && (
          <>
            {" · "}
            <Link href={`/coach/clienti/${cliente.id}?scheda=allenamento`}>{nomeCompleto(cliente)}</Link>
          </>
        )}
      </p>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl text-abete">{d.seduta.workout_name || "Allenamento"}</h1>
        {!d.seduta.seen_by_coach_at && d.seduta.completed_at && (
          <form action={segnaSedutaVista}>
            <input type="hidden" name="id" value={id} />
            <Bottone variante="secondario">Segna come visto</Bottone>
          </form>
        )}
      </div>
      <DettaglioSeduta d={d} />
    </div>
  );
}
