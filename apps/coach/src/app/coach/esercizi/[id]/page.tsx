import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avviso, Bottone, Campo, Caricamento, Etichetta, Scheda, Selezione } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { CaricaFile } from "@/components/carica-file";
import { FormEsercizio } from "@/components/coach/form-esercizio";
import { richiediCoach } from "@/lib/auth";
import { ATTREZZATURE, GRUPPI_MUSCOLARI, PATTERN, TIPI_MOVIMENTO, etichetta } from "@/lib/domain/catalogo";
import { youtubeEmbed } from "@/lib/domain/youtube";
import {
  aggiornaEsercizio,
  aggiungiAlternativa,
  aggiungiLink,
  duplicaEsercizio,
  eliminaAllegato,
  eliminaEsercizio,
  registraVideo,
  togliAlternativa,
} from "@/lib/azioni/esercizi";
import type { Esercizio } from "@/lib/tipi";

export const metadata = { title: "Esercizio" };

export default function PaginaEsercizio({ params, searchParams }: PageProps<"/coach/esercizi/[id]">) {
  return (
    <Suspense fallback={<Caricamento righe={6} />}>
      <Contenuto params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenuto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, unknown>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const { supabase, coach } = await richiediCoach();
  const { data: e } = await supabase
    .from("exercises")
    .select("*, exercise_muscles(muscle_group, volume), exercise_assets(*)")
    .eq("id", id)
    .maybeSingle<Esercizio>();
  if (!e) notFound();
  const mio = e.coach_id === coach.id;

  const [{ data: alt }, { data: tutti }] = await Promise.all([
    supabase.from("exercise_alternatives").select("alternative_id, exercises!exercise_alternatives_alternative_id_fkey(id, name)").eq("exercise_id", id),
    mio ? supabase.from("exercises").select("id, name").neq("id", id).order("name") : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);
  const alternative = (alt ?? []).map((a) => (a as unknown as { exercises: { id: string; name: string } }).exercises).filter(Boolean);
  const files = (e.exercise_assets ?? []).filter((a) => a.kind === "file" && a.storage_path);
  const firmati = files.length
    ? (await supabase.storage.from("exercise-media").createSignedUrls(files.map((f) => f.storage_path!), 3600)).data ?? []
    : [];
  const urlFile = (path: string | null) => firmati.find((f) => f.path === path)?.signedUrl;

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">
            <Link href="/coach/esercizi">Libreria esercizi</Link> · {mio ? "personale" : "di base"}
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-abete">{e.name}</h1>
        </div>
        <div className="flex gap-2">
          <form action={duplicaEsercizio}>
            <input type="hidden" name="id" value={e.id} />
            <Bottone variante="secondario">{mio ? "Duplica" : "Copia nei miei esercizi"}</Bottone>
          </form>
          {mio && (
            <form action={eliminaEsercizio}>
              <input type="hidden" name="id" value={e.id} />
              <Bottone variante="pericolo">Elimina</Bottone>
            </form>
          )}
        </div>
      </header>
      {sp.creato === "1" && (
        <div className="mb-5">
          <Avviso tipo="ok">Esercizio creato. Ora puoi aggiungere i video.</Avviso>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-5">
        <Scheda titolo="Esercizio" className="lg:col-span-3">
          {mio ? (
            <FormEsercizio azione={aggiornaEsercizio.bind(null, e.id)} esercizio={e} />
          ) : (
            <div className="space-y-4 text-sm">
              {e.description && <p>{e.description}</p>}
              <div className="flex flex-wrap gap-2">
                {e.exercise_muscles
                  .toSorted((a, b) => b.volume - a.volume)
                  .map((m) => (
                    <Etichetta key={m.muscle_group} colore={m.volume === 1 ? "var(--larice)" : undefined}>
                      {etichetta(GRUPPI_MUSCOLARI, m.muscle_group)} · {m.volume === 1 ? "1" : "0,5"}
                    </Etichetta>
                  ))}
              </div>
              <p className="text-roccia">
                {etichetta(TIPI_MOVIMENTO, e.movement_type)} · {etichetta(ATTREZZATURE, e.equipment)}
                {e.pattern && ` · ${etichetta(PATTERN, e.pattern)}`}
              </p>
              <p className="text-roccia">È un esercizio della libreria di base: copialo nei tuoi per modificarlo e aggiungere i tuoi video.</p>
            </div>
          )}
        </Scheda>

        <div className="space-y-5 lg:col-span-2">
          <Scheda titolo="Video e allegati">
            {e.exercise_assets?.length ? (
              <ul className="mb-4 space-y-4">
                {e.exercise_assets.map((a) => {
                  const embed = a.kind === "link" && a.url ? youtubeEmbed(a.url) : null;
                  const src = a.kind === "file" ? urlFile(a.storage_path) : null;
                  return (
                    <li key={a.id}>
                      <p className="mb-2 flex items-center justify-between text-sm font-medium text-abete">
                        {a.title}
                        {mio && (
                          <form action={eliminaAllegato}>
                            <input type="hidden" name="id" value={a.id} />
                            <button className="text-xs font-normal text-roccia underline hover:text-errore">Elimina</button>
                          </form>
                        )}
                      </p>
                      {embed && (
                        <iframe
                          src={embed}
                          title={a.title}
                          className="aspect-video w-full rounded-lg"
                          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          loading="lazy"
                        />
                      )}
                      {src && (/\.(png|jpe?g|webp|gif)$/i.test(a.storage_path ?? "") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt={a.title} className="w-full rounded-lg" />
                      ) : (
                        <video src={src} controls playsInline preload="metadata" className="w-full rounded-lg" />
                      ))}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-roccia">Nessun video. Il migliore per i tuoi clienti è il tuo.</p>
            )}
            {mio && (
              <div className="space-y-5 border-t border-dolomia pt-4">
                <FormAzione azione={aggiungiLink.bind(null, e.id)} etichetta="Collega video" variante="secondario">
                  <Campo etichetta="Titolo" nome="title" obbligatorio placeholder="Esecuzione" />
                  <Campo etichetta="Link YouTube" nome="url" type="url" obbligatorio placeholder="https://youtu.be/…" />
                </FormAzione>
                <div>
                  <p className="mb-2 text-sm font-medium text-abete">Oppure carica un video o una foto (max 50 MB)</p>
                  <CaricaFile bucket="exercise-media" cartella={`${coach.id}/esercizi/${e.id}`} accetta="video/*,image/*" registra={registraVideo.bind(null, e.id)} />
                </div>
              </div>
            )}
          </Scheda>

          <Scheda titolo="Alternative">
            {alternative.length ? (
              <ul className="mb-4 space-y-2 text-sm">
                {alternative.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2">
                    <Link href={`/coach/esercizi/${a.id}`} className="text-abete underline">
                      {a.name}
                    </Link>
                    {mio && (
                      <form action={togliAlternativa}>
                        <input type="hidden" name="exercise_id" value={e.id} />
                        <input type="hidden" name="alternative_id" value={a.id} />
                        <button className="text-xs text-roccia underline hover:text-errore">Togli</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-roccia">Esercizi che il cliente può fare al posto di questo se manca l&apos;attrezzo.</p>
            )}
            {mio && (
              <FormAzione azione={aggiungiAlternativa.bind(null, e.id)} etichetta="Aggiungi" variante="secondario">
                <Selezione nome="alternative_id" opzioni={(tutti ?? []).map((x) => [x.id, x.name] as [string, string])} vuota="Scegli un esercizio" aria-label="Esercizio alternativo" />
              </FormAzione>
            )}
          </Scheda>
        </div>
      </div>
    </>
  );
}
