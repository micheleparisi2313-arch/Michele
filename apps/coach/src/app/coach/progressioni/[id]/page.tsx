import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Bottone, Caricamento } from "@/components/ui";
import { EditorProgressione } from "@/components/programmi/editor-progressione";
import { richiediCoach } from "@/lib/auth";
import { eliminaProgressione } from "@/lib/azioni/programmi";
import type { PassoProgressione } from "@/lib/domain/programmi";

export const metadata = { title: "Progressione" };

export default function PaginaProgressione({ params }: PageProps<"/coach/progressioni/[id]">) {
  return (
    <>
      <p className="eyebrow mb-2">
        <Link href="/coach/progressioni">Progressioni</Link>
      </p>
      <Suspense fallback={<Caricamento righe={5} />}>
        <Contenuto params={params} />
      </Suspense>
    </>
  );
}

async function Contenuto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await richiediCoach();
  if (id === "nuova")
    return (
      <>
        <h1 className="mb-6 font-display text-3xl text-abete">Nuova progressione</h1>
        <EditorProgressione id={null} iniziale={{ name: "", level: "intermediate", folder: null, weeks: [] }} />
      </>
    );
  const { data } = await supabase.from("progressions").select("id, name, level, folder, weeks").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl text-abete">{data.name}</h1>
        <form action={eliminaProgressione} className="flex items-center gap-2">
          <input type="hidden" name="id" value={id} />
          <label className="flex items-center gap-2 text-sm text-roccia">
            <input type="checkbox" required className="accent-[var(--larice)]" /> Conferma
          </label>
          <Bottone variante="pericolo">Elimina</Bottone>
        </form>
      </div>
      <EditorProgressione id={id} iniziale={{ ...data, weeks: data.weeks as PassoProgressione[] }} />
    </>
  );
}
