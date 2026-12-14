import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Caricamento } from "@/components/ui";
import { SedutaCliente, type VoceSeduta } from "@/components/cliente/seduta";
import { richiediCliente } from "@/lib/auth";
import { caricaSeduta } from "@/lib/allenamento-server";
import { GIORNI } from "@/lib/domain/programmi";

export const metadata = { title: "Allenamento in corso" };

export default function PaginaSeduta({ params }: PageProps<"/cliente/allenamento/seduta/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={6} />}>
      <Contenuto params={params} />
    </Suspense>
  );
}

async function Contenuto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, cliente } = await richiediCliente();
  const d = await caricaSeduta(supabase, id);
  if (!d || d.seduta.client_id !== cliente.id) notFound();
  if (d.seduta.completed_at) redirect(`/cliente/allenamento/storico/${id}`);

  const file = d.esercizi.flatMap((e) => e.exercise_assets.filter((a) => a.kind === "file" && a.storage_path).map((a) => a.storage_path!));
  const firmati = file.length ? ((await supabase.storage.from("exercise-media").createSignedUrls(file, 7200)).data ?? []) : [];
  const perId = new Map(d.esercizi.map((e) => [e.id, e]));

  const voci: VoceSeduta[] = d.voci.map((v) => {
    const e = perId.get(v.exercise_id);
    return {
      ...v,
      nome: e?.name ?? "Esercizio",
      video: (e?.exercise_assets ?? [])
        .map((a) => ({ titolo: a.title, url: a.kind === "link" ? a.url : firmati.find((f) => f.path === a.storage_path)?.signedUrl }))
        .filter((a): a is { titolo: string; url: string } => !!a.url),
    };
  });
  const registrate: Record<string, { set_number: number; weight_kg: number | null; reps: number | null; duration_seconds: number | null; salvata: boolean }[]> = {};
  for (const s of d.serie) {
    if (!s.workout_item_id) continue;
    (registrate[s.workout_item_id] ??= []).push({
      set_number: s.set_number,
      weight_kg: s.weight_kg == null ? null : Number(s.weight_kg),
      reps: s.reps,
      duration_seconds: s.duration_seconds,
      salvata: true,
    });
  }
  const ultime = Object.fromEntries(
    [...d.ultime.entries()].map(([k, l]) => [k, l.map((s) => ({ weight_kg: s.weight_kg == null ? null : Number(s.weight_kg), reps: s.reps, duration_seconds: s.duration_seconds }))]),
  );

  return (
    <>
      <p className="eyebrow">
        <Link href="/cliente/allenamento">Allenamento</Link>
        {d.seduta.week_position && ` · Settimana ${d.seduta.week_position}`}
        {d.seduta.day && ` · ${GIORNI[d.seduta.day]}`}
      </p>
      <h1 className="mb-5 font-display text-3xl text-abete">{d.seduta.workout_name || "Allenamento"}</h1>
      <SedutaCliente sedutaId={id} voci={voci} registrate={registrate} ultime={ultime} cartellaVideo={`${cliente.coach_id}/${cliente.id}/${id}`} />
    </>
  );
}
