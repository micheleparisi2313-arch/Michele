import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avviso, Caricamento } from "@/components/ui";
import { DettaglioSeduta } from "@/components/allenamento/dettaglio-seduta";
import { richiediCliente } from "@/lib/auth";
import { caricaSeduta } from "@/lib/allenamento-server";

export const metadata = { title: "Allenamento" };

export default function DettaglioStorico({ params, searchParams }: PageProps<"/cliente/allenamento/storico/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={5} />}>
      <Contenuto params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenuto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, unknown>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, cliente } = await richiediCliente();
  const d = await caricaSeduta(supabase, id);
  if (!d || d.seduta.client_id !== cliente.id) notFound();
  return (
    <>
      <p className="eyebrow">
        <Link href="/cliente/allenamento/storico">Storico</Link>
      </p>
      <h1 className="mb-4 font-display text-3xl text-abete">{d.seduta.workout_name || "Allenamento"}</h1>
      {sp.fatto === "1" && (
        <div className="mb-4">
          <Avviso tipo="ok">Allenamento salvato. Il tuo coach lo vede subito.</Avviso>
        </div>
      )}
      <DettaglioSeduta d={d} />
    </>
  );
}
