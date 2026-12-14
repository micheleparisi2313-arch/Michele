import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avviso, Bottone, Caricamento, Etichetta, Scheda } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { EditorProgramma } from "@/components/programmi/editor";
import { AssegnaProgramma } from "@/components/programmi/assegna";
import { CampiInfoProgramma } from "@/components/programmi/form-info";
import type { ModelloWorkout, ProgressioneLeggera } from "@/components/programmi/tipi";
import { richiediCoach } from "@/lib/auth";
import { aggiornaInfoProgramma, cambiaStatoProgramma, duplicaProgramma, eliminaProgramma } from "@/lib/azioni/programmi";
import { dataBreve, nomeCompleto, oggiISO } from "@/lib/domain/clienti";
import { LIVELLI, STATI_PROGRAMMA, TIPOLOGIE_PROGRAMMA } from "@/lib/domain/programmi";
import { caricaEserciziLeggeri, caricaStruttura } from "@/lib/programmi-server";

export const metadata = { title: "Programma" };

export default function PaginaProgramma({ params, searchParams }: PageProps<"/coach/programmi/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={8} />}>
      <Contenuto params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenuto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, unknown>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, coach } = await richiediCoach();
  const { data: prog } = await supabase
    .from("programs")
    .select("*, clients(id, first_name, last_name)")
    .eq("id", id)
    .maybeSingle();
  if (!prog) notFound();
  const cliente = prog.clients as { id: string; first_name: string; last_name: string } | null;

  const [struttura, esercizi, { data: prg }, { data: mod }, { data: cl }, { data: cart }] = await Promise.all([
    caricaStruttura(supabase, id),
    caricaEserciziLeggeri(supabase, coach),
    supabase.from("progressions").select("id, name, weeks").order("name"),
    supabase.from("workout_templates").select("id, name, kind, items").order("name"),
    cliente ? Promise.resolve({ data: [] }) : supabase.from("clients").select("id, first_name, last_name").eq("active", true).order("first_name"),
    supabase.from("programs").select("folder").is("client_id", null).not("folder", "is", null),
  ]);
  const cartelle = [...new Set((cart ?? []).map((c) => c.folder as string))];
  const stato = prog.status as keyof typeof STATI_PROGRAMMA;

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">
            {cliente ? (
              <Link href={`/coach/clienti/${cliente.id}?scheda=allenamento`}>{nomeCompleto(cliente)} · Allenamento</Link>
            ) : (
              <Link href="/coach/programmi">Programmi</Link>
            )}
          </p>
          <h1 className="font-display text-3xl text-abete">{prog.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-roccia">
            {prog.is_template && <Etichetta colore="var(--larice)">Modello</Etichetta>}
            {cliente && <Etichetta>{STATI_PROGRAMMA[stato]}</Etichetta>}
            <span>
              {LIVELLI[prog.level as keyof typeof LIVELLI]} · {TIPOLOGIE_PROGRAMMA[prog.kind as keyof typeof TIPOLOGIE_PROGRAMMA]}
              {prog.start_date && ` · dal ${dataBreve(prog.start_date)}`}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {cliente &&
            (["active", "completed", "archived"] as const)
              .filter((s) => s !== stato)
              .map((s) => (
                <form key={s} action={cambiaStatoProgramma}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="status" value={s} />
                  <Bottone variante="secondario">{{ active: "Riattiva", completed: "Segna concluso", archived: "Archivia" }[s]}</Bottone>
                </form>
              ))}
          <form action={duplicaProgramma}>
            <input type="hidden" name="id" value={id} />
            <Bottone variante="secondario">Duplica</Bottone>
          </form>
        </div>
      </header>

      {sp.assegnato === "1" && (
        <div className="mb-5">
          <Avviso tipo="ok">Programma assegnato: questa è la copia del cliente, le modifiche qui valgono solo per lui.</Avviso>
        </div>
      )}

      <EditorProgramma
        programId={id}
        iniziale={struttura}
        esercizi={esercizi}
        progressioni={(prg ?? []) as ProgressioneLeggera[]}
        modelli={(mod ?? []) as ModelloWorkout[]}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Scheda titolo="Informazioni">
          <FormAzione azione={aggiornaInfoProgramma.bind(null, id)}>
            <CampiInfoProgramma valori={prog} cartelle={cartelle} libreria={!cliente} />
          </FormAzione>
        </Scheda>
        <div className="space-y-5">
          {!cliente && (
            <Scheda titolo="Assegna a un cliente">
              <p className="mb-4 text-sm text-roccia">Il cliente riceve una copia: potrai adattarla senza toccare questo programma.</p>
              <AssegnaProgramma
                programId={id}
                clienti={(cl ?? []).map((c) => [c.id, nomeCompleto(c)] as [string, string])}
                oggi={oggiISO()}
              />
            </Scheda>
          )}
          <Scheda titolo="Elimina programma">
            <p className="mb-4 text-sm text-roccia">
              {cliente ? "Le sedute già registrate dal cliente restano nello storico." : "Le copie già assegnate ai clienti non vengono toccate."}
            </p>
            <form action={eliminaProgramma}>
              <input type="hidden" name="id" value={id} />
              <label className="mb-3 flex items-center gap-2 text-sm text-roccia">
                <input type="checkbox" required className="accent-[var(--larice)]" /> Sì, voglio eliminarlo
              </label>
              <Bottone variante="pericolo">Elimina definitivamente</Bottone>
            </form>
          </Scheda>
        </div>
      </div>
    </>
  );
}
