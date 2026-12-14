import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Caricamento, Intestazione, Scheda } from "@/components/ui";
import { FormCliente } from "@/components/coach/form-cliente";
import { richiediCoach } from "@/lib/auth";
import { aggiornaCliente } from "@/lib/azioni/clienti";
import type { Cliente, Tipologia } from "@/lib/tipi";

export const metadata = { title: "Modifica cliente" };

export default function ModificaCliente({ params }: PageProps<"/coach/clienti/[id]/modifica">) {
  return (
    <>
      <Intestazione sopra="Clienti" titolo="Modifica cliente" />
      <Scheda className="max-w-3xl">
        <Suspense fallback={<Caricamento righe={5} />}>
          <Form params={params} />
        </Suspense>
      </Scheda>
    </>
  );
}

async function Form({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await richiediCoach();
  const [{ data: cliente }, { data: tipologie }, { data: link }] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).single<Cliente>(),
    supabase.from("client_types").select("id, name, color").order("name"),
    supabase.from("client_type_links").select("type_id").eq("client_id", id),
  ]);
  if (!cliente) notFound();
  return (
    <FormCliente
      azione={aggiornaCliente.bind(null, id)}
      cliente={cliente}
      tipologie={(tipologie ?? []) as Tipologia[]}
      selezionate={(link ?? []).map((l) => l.type_id as string)}
    />
  );
}
