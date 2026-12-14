"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { Avviso, Bottone, Campo, AreaTesto, INPUT, cx } from "@/components/ui";
import { InviaForm } from "@/components/form-azione";
import { CaricaFile } from "@/components/carica-file";
import { chiudiSeduta, registraEsecuzione, registraSerie, segnalaDolore, togliSerie } from "@/lib/azioni/allenamento";
import { consiglioCarico, e1rm, secondiInTesto, type VoceProgramma } from "@/lib/domain/programmi";

export type VoceSeduta = VoceProgramma & { nome: string; video: { titolo: string; url: string }[] };
type Riga = { set_number: number; weight_kg: number | null; reps: number | null; duration_seconds: number | null; salvata: boolean };

const CONSIGLI = {
  sali: "Sei sopra il range: la prossima volta aumenta il carico.",
  scendi: "Sei sotto il range: la prossima volta cala un po' il carico.",
  ok: "Sei nel range: ottimo lavoro.",
};

export function SedutaCliente({
  sedutaId,
  voci,
  registrate,
  ultime,
  cartellaVideo,
}: {
  sedutaId: string;
  voci: VoceSeduta[];
  registrate: Record<string, Riga[]>;
  ultime: Record<string, { weight_kg: number | null; reps: number | null; duration_seconds: number | null }[]>;
  cartellaVideo: string;
}) {
  const [timer, setTimer] = useState<{ fine: number; totale: number } | null>(null);
  return (
    <>
      <ol className="space-y-4">
        {voci.map((v) => (
          <li key={v.id}>
            <SchedaEsercizio
              voce={v}
              sedutaId={sedutaId}
              iniziali={registrate[v.id] ?? []}
              ultima={ultime[v.exercise_id] ?? []}
              cartellaVideo={cartellaVideo}
              onRecupero={(s) => s > 0 && setTimer({ fine: Date.now() + s * 1000, totale: s })}
            />
          </li>
        ))}
      </ol>
      <FineSeduta sedutaId={sedutaId} />
      {timer && <Recupero fine={timer.fine} totale={timer.totale} onChiudi={() => setTimer(null)} />}
    </>
  );
}

function SchedaEsercizio({
  voce,
  sedutaId,
  iniziali,
  ultima,
  cartellaVideo,
  onRecupero,
}: {
  voce: VoceSeduta;
  sedutaId: string;
  iniziali: Riga[];
  ultima: { weight_kg: number | null; reps: number | null; duration_seconds: number | null }[];
  cartellaVideo: string;
  onRecupero: (secondi: number) => void;
}) {
  const quante = Math.max(voce.sets ?? 1, iniziali.length, 1);
  const [righe, setRighe] = useState<Riga[]>(() =>
    Array.from({ length: quante }, (_, n) => iniziali.find((r) => r.set_number === n + 1) ?? { set_number: n + 1, weight_kg: null, reps: null, duration_seconds: null, salvata: false }),
  );
  const [errore, setErrore] = useState<string>();
  const [video, setVideo] = useState(false);
  const [, avvia] = useTransition();
  const aTempo = voce.set_type === "time";

  const cambia = (n: number, campi: Partial<Riga>) => setRighe((x) => x.map((r, i) => (i === n ? { ...r, ...campi, salvata: false } : r)));

  function salva(n: number) {
    const r = righe[n];
    avvia(async () => {
      const esito = await registraSerie({
        session_id: sedutaId,
        workout_item_id: voce.id,
        exercise_id: voce.exercise_id,
        set_number: r.set_number,
        weight_kg: r.weight_kg,
        reps: aTempo ? null : r.reps,
        duration_seconds: aTempo ? r.duration_seconds : null,
        rpe: null,
      });
      setErrore(esito?.errore);
      if (!esito?.errore) {
        setRighe((x) => x.map((y, i) => (i === n ? { ...y, salvata: true } : y)));
        onRecupero(voce.rest_seconds ?? 0);
      }
    });
  }

  function togli(n: number) {
    const r = righe[n];
    avvia(async () => {
      if (r.salvata) await togliSerie(sedutaId, voce.id, r.set_number);
      setRighe((x) => x.filter((_, i) => i !== n).map((y, i) => ({ ...y, set_number: i + 1 })));
    });
  }

  const salvate = righe.filter((r) => r.salvata);
  const ultimaSalvata = salvate.at(-1);
  const consiglio = !aTempo && salvate.length >= (voce.sets ?? 1) ? consiglioCarico(voce.reps, ultimaSalvata?.reps) : null;
  const migliore = Math.max(0, ...salvate.map((r) => e1rm(r.weight_kg, r.reps) ?? 0));
  const prescrizione = [
    voce.sets != null && `${voce.sets} × ${voce.reps || "-"}`,
    voce.rest_seconds != null && `Rec ${secondiInTesto(voce.rest_seconds)}`,
    voce.weight && `${voce.weight} kg`,
    voce.rir && `RIR ${voce.rir}`,
    voce.rpe && `RPE ${voce.rpe}`,
    voce.tut && `TUT ${voce.tut}`,
  ].filter(Boolean);

  return (
    <article className="rounded-2xl border border-dolomia bg-carta p-4">
      <header className="mb-3">
        <h2 className="font-medium text-abete">
          {voce.group_label && <span className="mr-1.5 font-mono text-larice">{voce.group_label}</span>}
          {voce.nome}
        </h2>
        <p className="mt-1 font-mono text-xs text-roccia">{prescrizione.join(" · ")}</p>
        {voce.note && <p className="mt-2 text-sm text-abete">{voce.note}</p>}
        {voce.video.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {voce.video.map((v) => (
              <a key={v.url} href={v.url} target="_blank" rel="noreferrer" className="rounded-full bg-morbido px-3 py-1 text-xs font-medium text-abete">
                ▶ {v.titolo}
              </a>
            ))}
          </div>
        )}
        {ultima.length > 0 && (
          <p className="mt-2 text-xs text-roccia">
            Ultima volta: {ultima.map((u) => (u.duration_seconds != null ? secondiInTesto(u.duration_seconds) : `${u.weight_kg ?? "-"}×${u.reps ?? "-"}`)).join(", ")}
          </p>
        )}
      </header>

      <table className="w-full text-sm">
        <thead className="font-mono text-xs uppercase text-roccia">
          <tr>
            <th className="w-10 pb-1 text-left">Serie</th>
            <th className="pb-1 text-left">Kg</th>
            <th className="pb-1 text-left">{aTempo ? "Tempo (mm:ss)" : "Rip"}</th>
            <th className="w-20" />
          </tr>
        </thead>
        <tbody>
          {righe.map((r, n) => (
            <tr key={r.set_number} className={cx(r.salvata && "text-abete")}>
              <td className="py-1 font-mono">{r.set_number}</td>
              <td className="py-1 pr-2">
                <input
                  className={cx(INPUT, "h-10 w-full px-2")}
                  inputMode="decimal"
                  aria-label={`Kg serie ${r.set_number}`}
                  placeholder={ultima[n]?.weight_kg != null ? String(ultima[n].weight_kg) : ""}
                  value={r.weight_kg ?? ""}
                  onChange={(e) => {
                    const v = e.target.value.replace(",", ".");
                    cambia(n, { weight_kg: v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : r.weight_kg });
                  }}
                />
              </td>
              <td className="py-1 pr-2">
                {aTempo ? (
                  <input
                    className={cx(INPUT, "h-10 w-full px-2")}
                    aria-label={`Tempo serie ${r.set_number}`}
                    placeholder={voce.reps}
                    defaultValue={secondiInTesto(r.duration_seconds)}
                    onBlur={(e) => {
                      const m = e.target.value.trim().match(/^(\d{1,3})(?::([0-5]\d))?$/);
                      cambia(n, { duration_seconds: m ? (m[2] ? Number(m[1]) * 60 + Number(m[2]) : Number(m[1])) : null });
                    }}
                  />
                ) : (
                  <input
                    className={cx(INPUT, "h-10 w-full px-2")}
                    inputMode="numeric"
                    aria-label={`Ripetizioni serie ${r.set_number}`}
                    placeholder={ultima[n]?.reps != null ? String(ultima[n].reps) : voce.reps}
                    value={r.reps ?? ""}
                    onChange={(e) => cambia(n, { reps: e.target.value === "" ? null : Number(e.target.value.replace(/\D/g, "")) })}
                  />
                )}
              </td>
              <td className="whitespace-nowrap py-1 text-right">
                <button
                  type="button"
                  onClick={() => salva(n)}
                  className={cx("size-10 rounded-lg text-lg", r.salvata ? "bg-abete text-neve" : "bg-morbido text-abete")}
                  aria-label={r.salvata ? `Serie ${r.set_number} salvata` : `Salva serie ${r.set_number}`}
                >
                  ✓
                </button>
                <button type="button" onClick={() => togli(n)} className="ml-1 px-1 text-roccia" aria-label={`Togli serie ${r.set_number}`}>
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        <button
          type="button"
          className="font-medium text-abete"
          onClick={() => setRighe((x) => [...x, { set_number: x.length + 1, weight_kg: x.at(-1)?.weight_kg ?? null, reps: null, duration_seconds: null, salvata: false }])}
        >
          + Aggiungi serie
        </button>
        <button type="button" className="text-roccia" onClick={() => setVideo((v) => !v)}>
          {video ? "Chiudi" : "Invia un video dell'esecuzione"}
        </button>
        {migliore > 0 && <span className="ml-auto font-mono text-xs text-roccia">Massimale stimato {migliore} kg</span>}
      </div>
      {consiglio && <p className={cx("mt-2 text-sm", consiglio === "ok" ? "text-abete" : "text-larice")}>{CONSIGLI[consiglio]}</p>}
      <Avviso>{errore}</Avviso>
      {video && (
        <div className="mt-3 border-t border-dolomia pt-3">
          <CaricaFile
            bucket="executions"
            cartella={cartellaVideo}
            accetta="video/*"
            etichetta="Invia video"
            registra={registraEsecuzione.bind(null, voce.exercise_id, sedutaId)}
          />
        </div>
      )}
    </article>
  );
}

function Recupero({ fine, totale, onChiudi }: { fine: number; totale: number; onChiudi: () => void }) {
  const [resto, setResto] = useState(totale);
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((fine - Date.now()) / 1000));
      setResto(s);
      if (s === 0) {
        clearInterval(t);
        navigator.vibrate?.(400);
      }
    }, 250);
    return () => clearInterval(t);
  }, [fine]);
  return (
    <div role="timer" aria-live="polite" className="fixed inset-x-0 bottom-20 z-20 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-abete px-5 py-3 text-neve shadow-lg">
      <span className="text-sm">{resto > 0 ? "Recupero" : "Si riparte!"}</span>
      <span className="font-mono text-2xl">{secondiInTesto(resto)}</span>
      <div className="h-1 flex-1 overflow-hidden rounded bg-neve/20">
        <div className="h-full bg-larice transition-[width]" style={{ width: `${(resto / totale) * 100}%` }} />
      </div>
      <button type="button" onClick={onChiudi} className="text-sm underline">
        Chiudi
      </button>
    </div>
  );
}

function FineSeduta({ sedutaId }: { sedutaId: string }) {
  const [stato, esegui] = useActionState(chiudiSeduta.bind(null, sedutaId), undefined);
  const [dolore, esegui2] = useActionState(segnalaDolore, undefined);
  const [apriDolore, setApriDolore] = useState(false);
  return (
    <section className="mt-6 space-y-4">
      <form action={esegui} className="space-y-4 rounded-2xl border border-dolomia bg-carta p-4">
        <h2 className="font-medium text-abete">Finito?</h2>
        <fieldset>
          <legend className="mb-2 text-sm text-roccia">Quanto è stato duro, da 1 (facile) a 10 (al limite)?</legend>
          <div className="grid grid-cols-10 gap-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <label key={n} className="cursor-pointer">
                <input type="radio" name="perceived_difficulty" value={n} className="peer sr-only" />
                <span className="block rounded-md bg-morbido py-2 text-center font-mono text-sm text-abete peer-checked:bg-abete peer-checked:text-neve">{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <AreaTesto etichetta="Note per il coach" nome="note" rows={2} placeholder="Come ti sei sentito, cosa non ti è tornato…" />
        <Avviso>{stato?.errore}</Avviso>
        <InviaForm className="w-full">Termina allenamento</InviaForm>
      </form>
      <div className="rounded-2xl border border-dolomia bg-carta p-4">
        <button type="button" className="text-sm font-medium text-abete" onClick={() => setApriDolore((x) => !x)}>
          {apriDolore ? "Chiudi" : "Hai sentito dolore? Segnalalo"}
        </button>
        {apriDolore && (
          <form action={esegui2} className="mt-3 space-y-3">
            <input type="hidden" name="session_id" value={sedutaId} />
            <Campo etichetta="Dove?" nome="body_part" obbligatorio placeholder="Es. spalla destra" />
            <Campo etichetta="Intensità da 1 a 10" nome="intensity" type="number" min={1} max={10} obbligatorio />
            <AreaTesto etichetta="Durante quale esercizio, com'era il dolore" nome="note" rows={2} />
            <Avviso>{dolore?.errore}</Avviso>
            <Avviso tipo="ok">{dolore?.ok}</Avviso>
            <Bottone variante="secondario">Invia al coach</Bottone>
          </form>
        )}
      </div>
    </section>
  );
}
