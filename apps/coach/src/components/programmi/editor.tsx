"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Avviso, Bottone, Etichetta, cx } from "@/components/ui";
import { GRUPPI_MUSCOLARI, etichetta } from "@/lib/domain/catalogo";
import { volumePerGruppo } from "@/lib/domain/volume";
import {
  GIORNI,
  TIPI_SERIE,
  aggiungiSettimana,
  applicaProgressione,
  copiaSettimana,
  eliminaSettimana,
  etichetteGruppi,
  nuovaVoce,
  secondiInTesto,
  testoInSecondi,
  type CampoProgressione,
  type StrutturaProgramma,
  type TipoGruppo,
  type VoceProgramma,
  type WorkoutProgramma,
} from "@/lib/domain/programmi";
import { salvaStruttura, salvaWorkoutModello } from "@/lib/azioni/programmi";
import { Finestra, ScegliEsercizi } from "./scegli-esercizi";
import type { EsercizioLeggero, ModelloWorkout, ProgressioneLeggera } from "./tipi";

type Selettore = { tipo: "aggiungi"; workoutId: string } | { tipo: "sostituisci"; workoutId: string; itemId: string };

const LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NOMI_GRUPPO: Record<TipoGruppo, string> = { superset: "Superserie", circuit: "Circuito", alternative: "Alternativa" };

export function EditorProgramma({
  programId,
  iniziale,
  esercizi,
  progressioni,
  modelli,
}: {
  programId: string;
  iniziale: StrutturaProgramma;
  esercizi: EsercizioLeggero[];
  progressioni: ProgressioneLeggera[];
  modelli: ModelloWorkout[];
}) {
  const [salvata, setSalvata] = useState(iniziale);
  const [p, setP] = useState<StrutturaProgramma>(iniziale.weeks.length ? iniziale : aggiungiSettimana(iniziale));
  const [sett, setSett] = useState(1);
  const [vista, setVista] = useState<"lista" | "colonne">("lista");
  const [selettore, setSelettore] = useState<Selettore | null>(null);
  const [copia, setCopia] = useState(false);
  const [progr, setProgr] = useState<{ workout: WorkoutProgramma; item: VoceProgramma } | null>(null);
  const [daSalvare, setDaSalvare] = useState<WorkoutProgramma | null>(null);
  const [carica, setCarica] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ errore?: string; ok?: string }>({});
  const [inSalvataggio, avvia] = useTransition();

  const perId = useMemo(() => new Map(esercizi.map((e) => [e.id, e])), [esercizi]);
  const modificato = JSON.stringify(p) !== JSON.stringify(salvata);
  const settimana = p.weeks.find((w) => w.position === sett) ?? p.weeks[0];

  useEffect(() => {
    if (!modificato) return;
    const avvisa = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avvisa);
    return () => window.removeEventListener("beforeunload", avvisa);
  }, [modificato]);

  // --- modifiche alla struttura ---
  const aggiornaWorkout = (id: string, f: (w: WorkoutProgramma) => WorkoutProgramma) =>
    setP((x) => ({ weeks: x.weeks.map((w) => ({ ...w, workouts: w.workouts.map((wo) => (wo.id === id ? f(wo) : wo)) })) }));
  const aggiornaVoce = (wid: string, iid: string, campi: Partial<VoceProgramma>) =>
    aggiornaWorkout(wid, (w) => ({ ...w, items: w.items.map((i) => (i.id === iid ? { ...i, ...campi } : i)) }));
  const riordina = (items: VoceProgramma[]) => items.map((i, n) => ({ ...i, position: n + 1 }));

  function nuovoWorkout() {
    const giorniUsati = new Set(settimana.workouts.map((w) => w.day));
    const day = [1, 2, 3, 4, 5, 6, 7].find((d) => !giorniUsati.has(d)) ?? 7;
    const lettera = LETTERE[settimana.workouts.length] ?? "";
    setP((x) => ({
      weeks: x.weeks.map((w) =>
        w.id === settimana.id
          ? { ...w, workouts: [...w.workouts, { id: crypto.randomUUID(), day, name: `${lettera}${sett}`, position: 1, items: [] }] }
          : w,
      ),
    }));
  }

  function eliminaWorkout(id: string) {
    if (!confirm("Eliminare questo workout dalla settimana?")) return;
    setP((x) => ({ weeks: x.weeks.map((w) => ({ ...w, workouts: w.workouts.filter((wo) => wo.id !== id) })) }));
  }

  function scegli(ids: string[]) {
    if (!selettore) return;
    if (selettore.tipo === "aggiungi")
      aggiornaWorkout(selettore.workoutId, (w) => ({ ...w, items: riordina([...w.items, ...ids.map((e, n) => nuovaVoce(e, w.items.length + n + 1))]) }));
    else aggiornaVoce(selettore.workoutId, selettore.itemId, { exercise_id: ids[0] });
    setSelettore(null);
  }

  function sposta(w: WorkoutProgramma, idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= w.items.length) return;
    const items = [...w.items];
    [items[idx], items[j]] = [items[j], items[idx]];
    aggiornaWorkout(w.id, (x) => ({ ...x, items: riordina(items) }));
  }

  function duplicaVoce(w: WorkoutProgramma, idx: number) {
    const items = [...w.items];
    items.splice(idx + 1, 0, { ...items[idx], id: crypto.randomUUID() });
    aggiornaWorkout(w.id, (x) => ({ ...x, items: riordina(items) }));
  }

  function togliVoce(w: WorkoutProgramma, id: string) {
    aggiornaWorkout(w.id, (x) => ({ ...x, items: riordina(pulisciGruppi(x.items.filter((i) => i.id !== id))) }));
  }

  // Collega l'esercizio al successivo (superserie). Il recupero del primo va a zero.
  function collega(w: WorkoutProgramma, idx: number) {
    const a = w.items[idx];
    const b = w.items[idx + 1];
    if (!b) return;
    const usate = new Set(w.items.map((i) => i.group_label).filter(Boolean));
    const label = a.group_label ?? b.group_label ?? [...LETTERE].find((l) => !usate.has(l)) ?? "Z";
    const kind = a.group_kind ?? b.group_kind ?? "superset";
    aggiornaWorkout(w.id, (x) => ({
      ...x,
      items: x.items.map((i, n) =>
        n === idx ? { ...i, group_label: label, group_kind: kind, rest_seconds: kind === "alternative" ? i.rest_seconds : 0 } : n === idx + 1 ? { ...i, group_label: label, group_kind: kind } : i,
      ),
    }));
  }

  function scollega(w: WorkoutProgramma, id: string) {
    aggiornaWorkout(w.id, (x) => ({ ...x, items: pulisciGruppi(x.items.map((i) => (i.id === id ? { ...i, group_label: null, group_kind: null } : i))) }));
  }

  function caricaModello(workoutId: string, modelloId: string) {
    const m = modelli.find((x) => x.id === modelloId);
    if (!m) return;
    aggiornaWorkout(workoutId, (w) => ({
      ...w,
      items: riordina([...w.items, ...m.items.map((i) => ({ ...i, id: crypto.randomUUID() }))]),
    }));
    setCarica(null);
  }

  function salva() {
    avvia(async () => {
      const r = await salvaStruttura(programId, p);
      setMsg(r ?? {});
      if (!r?.errore) setSalvata(p);
    });
  }

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-2 mb-4 flex flex-wrap items-center gap-2 border-b border-dolomia bg-neve/95 px-2 py-3 backdrop-blur">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Settimane">
          {p.weeks.map((w) => (
            <button
              key={w.id}
              type="button"
              role="tab"
              aria-selected={w.position === sett}
              onClick={() => setSett(w.position)}
              className={cx("h-9 rounded-lg px-3 text-sm", w.position === sett ? "bg-abete text-su-primario" : "bg-carta text-abete border border-dolomia")}
            >
              Sett. {w.position}
            </button>
          ))}
          <button type="button" onClick={() => setP((x) => aggiungiSettimana(x))} className="h-9 rounded-lg border border-dashed border-dolomia px-3 text-sm text-abete" title="Aggiungi una settimana vuota">
            +
          </button>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select value={vista} onChange={(e) => setVista(e.target.value as "lista" | "colonne")} className="h-9 rounded-lg border border-dolomia bg-carta px-2 text-sm" aria-label="Vista">
            <option value="lista">Vista lista</option>
            <option value="colonne">Vista settimane</option>
          </select>
          <Bottone variante="secondario" type="button" onClick={() => setCopia(true)}>
            Copia settimana
          </Bottone>
          {p.weeks.length > 1 && (
            <Bottone
              variante="pericolo"
              type="button"
              onClick={() => {
                if (!confirm(`Eliminare la settimana ${sett}?`)) return;
                setP((x) => eliminaSettimana(x, sett));
                setSett(1);
              }}
            >
              Elimina sett.
            </Bottone>
          )}
          <Bottone variante="fantasma" type="button" disabled={!modificato} onClick={() => setP(salvata)}>
            Annulla
          </Bottone>
          <Bottone type="button" disabled={!modificato || inSalvataggio} onClick={salva}>
            {inSalvataggio ? "Salvo…" : modificato ? "Salva" : "Salvato"}
          </Bottone>
        </div>
      </div>
      <div className="mb-4 space-y-2">
        <Avviso>{msg.errore}</Avviso>
        {!modificato && msg.ok && <Avviso tipo="ok">{msg.ok}</Avviso>}
      </div>

      {vista === "colonne" ? (
        <VistaColonne p={p} perId={perId} />
      ) : (
        <div className="space-y-5">
          {settimana.workouts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-dolomia p-8 text-center text-roccia">Nessun workout in questa settimana.</div>
          )}
          {settimana.workouts.map((w) => {
            const etichette = etichetteGruppi(w.items);
            const volume = volumePerGruppo(w.items.map((i) => ({ serie: i.sets ?? 0, muscoli: perId.get(i.exercise_id)?.muscoli ?? [] })));
            return (
              <section key={w.id} className="rounded-2xl border border-dolomia bg-carta">
                <header className="flex flex-wrap items-center gap-2 border-b border-dolomia p-4">
                  <select
                    value={w.day}
                    onChange={(e) => aggiornaWorkout(w.id, (x) => ({ ...x, day: Number(e.target.value) }))}
                    className="h-9 rounded-lg border border-dolomia bg-carta px-2 text-sm"
                    aria-label="Giorno"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                      <option key={d} value={d}>
                        {GIORNI[d]}
                      </option>
                    ))}
                  </select>
                  <input
                    value={w.name}
                    onChange={(e) => aggiornaWorkout(w.id, (x) => ({ ...x, name: e.target.value }))}
                    placeholder="Es. A1 - Quadricipiti e spalle"
                    className="h-9 min-w-48 flex-1 rounded-lg border border-dolomia bg-carta px-3 font-display text-lg text-abete"
                    aria-label="Nome del workout"
                  />
                  <Bottone variante="fantasma" type="button" onClick={() => setDaSalvare(w)} disabled={!w.items.length}>
                    Salva come modello
                  </Bottone>
                  <Bottone variante="fantasma" type="button" onClick={() => eliminaWorkout(w.id)}>
                    Elimina
                  </Bottone>
                </header>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-sm">
                    <thead className="eyebrow text-left">
                      <tr className="border-b border-dolomia/60">
                        <th className="w-10 px-2 py-2" />
                        <th className="px-2 py-2 font-medium">Esercizio</th>
                        <th className="px-1 py-2 font-medium">Tipo</th>
                        <th className="px-1 py-2 font-medium">Serie</th>
                        <th className="px-1 py-2 font-medium">Rip / tempo</th>
                        <th className="px-1 py-2 font-medium">Rec</th>
                        <th className="px-1 py-2 font-medium">Peso</th>
                        <th className="px-1 py-2 font-medium">RPE</th>
                        <th className="px-1 py-2 font-medium">RIR</th>
                        <th className="px-1 py-2 font-medium">TUT</th>
                        <th className="px-2 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {w.items.map((i, idx) => {
                        const e = perId.get(i.exercise_id);
                        const etich = etichette.get(i.id);
                        return (
                          <tr key={i.id} className={cx("border-b border-dolomia/40 align-top", i.group_label && "bg-morbido/50")}>
                            <td className="px-2 py-2 font-mono text-xs text-roccia">{etich ?? idx + 1}</td>
                            <td className="px-2 py-2">
                              <button
                                type="button"
                                className="text-left font-medium text-abete hover:underline"
                                onClick={() => setSelettore({ tipo: "sostituisci", workoutId: w.id, itemId: i.id })}
                                title="Sostituisci esercizio"
                              >
                                {e?.name ?? "Esercizio non disponibile"}
                              </button>
                              {i.group_kind && (
                                <select
                                  value={i.group_kind}
                                  onChange={(ev) => {
                                    const kind = ev.target.value as TipoGruppo;
                                    aggiornaWorkout(w.id, (x) => ({ ...x, items: x.items.map((y) => (y.group_label === i.group_label ? { ...y, group_kind: kind } : y)) }));
                                  }}
                                  className="ml-2 rounded border border-dolomia bg-carta px-1 text-xs"
                                  aria-label="Tipo di gruppo"
                                >
                                  {Object.entries(NOMI_GRUPPO).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      {v}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <textarea
                                value={i.note}
                                onChange={(ev) => aggiornaVoce(w.id, i.id, { note: ev.target.value })}
                                placeholder="Nota per il cliente"
                                rows={i.note ? 2 : 1}
                                className="mt-1 block w-full resize-y rounded-md border border-transparent bg-transparent px-1 text-xs text-roccia hover:border-dolomia focus:border-abete focus:bg-carta focus:outline-none"
                                aria-label="Nota"
                              />
                            </td>
                            <td className="px-1 py-2">
                              <select
                                value={i.set_type}
                                onChange={(ev) => {
                                  const t = ev.target.value as VoceProgramma["set_type"];
                                  aggiornaVoce(w.id, i.id, { set_type: t, reps: t === "time" ? "00:01:00" : "", sets: t === "ramping" ? null : i.sets ?? 3 });
                                }}
                                className="h-8 rounded-md border border-dolomia bg-carta px-1 text-xs"
                                aria-label="Tipo di serie"
                              >
                                {Object.entries(TIPI_SERIE).map(([k, v]) => (
                                  <option key={k} value={k}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-1 py-2">
                              <Cella
                                valore={i.set_type === "ramping" ? "-" : i.sets?.toString() ?? ""}
                                disabilitata={i.set_type === "ramping"}
                                larghezza="w-12"
                                etichetta="Serie"
                                onCambia={(v) => aggiornaVoce(w.id, i.id, { sets: v === "" ? null : Math.max(0, Math.min(50, Number(v) || 0)) })}
                              />
                            </td>
                            <td className="px-1 py-2">
                              <Cella valore={i.reps} larghezza="w-24" etichetta="Ripetizioni o tempo" segnaposto={i.set_type === "time" ? "hh:mm:ss" : "8-10"} onCambia={(v) => aggiornaVoce(w.id, i.id, { reps: v })} />
                            </td>
                            <td className="px-1 py-2">
                              <CellaRecupero key={`${i.id}-${i.rest_seconds}`} valore={i.rest_seconds} onCambia={(s) => aggiornaVoce(w.id, i.id, { rest_seconds: s })} />
                            </td>
                            <td className="px-1 py-2">
                              <Cella valore={i.weight} larghezza="w-16" etichetta="Peso" onCambia={(v) => aggiornaVoce(w.id, i.id, { weight: v })} />
                            </td>
                            <td className="px-1 py-2">
                              <Cella valore={i.rpe} larghezza="w-12" etichetta="RPE" onCambia={(v) => aggiornaVoce(w.id, i.id, { rpe: v })} />
                            </td>
                            <td className="px-1 py-2">
                              <Cella valore={i.rir} larghezza="w-12" etichetta="RIR" onCambia={(v) => aggiornaVoce(w.id, i.id, { rir: v })} />
                            </td>
                            <td className="px-1 py-2">
                              <Cella valore={i.tut} larghezza="w-20" etichetta="TUT" segnaposto="3-1-X" onCambia={(v) => aggiornaVoce(w.id, i.id, { tut: v })} />
                            </td>
                            <td className="whitespace-nowrap px-2 py-2 text-right">
                              <Icona titolo="Su" onClick={() => sposta(w, idx, -1)}>↑</Icona>
                              <Icona titolo="Giù" onClick={() => sposta(w, idx, 1)}>↓</Icona>
                              {i.group_label ? (
                                <Icona titolo="Scollega dal gruppo" onClick={() => scollega(w, i.id)}>⊘</Icona>
                              ) : (
                                idx < w.items.length - 1 && <Icona titolo="Collega al successivo (superserie)" onClick={() => collega(w, idx)}>⛓</Icona>
                              )}
                              <Icona titolo="Applica una progressione" onClick={() => setProgr({ workout: w, item: i })}>↗</Icona>
                              <Icona titolo="Duplica" onClick={() => duplicaVoce(w, idx)}>⧉</Icona>
                              <Icona titolo="Elimina" onClick={() => togliVoce(w, i.id)}>×</Icona>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <footer className="flex flex-wrap items-center gap-2 p-4">
                  <Bottone variante="secondario" type="button" onClick={() => setSelettore({ tipo: "aggiungi", workoutId: w.id })}>
                    + Esercizio
                  </Bottone>
                  {modelli.length > 0 && (
                    <Bottone variante="fantasma" type="button" onClick={() => setCarica(w.id)}>
                      Carica workout o blocco
                    </Bottone>
                  )}
                  {volume.length > 0 && (
                    <div className="ml-auto flex flex-wrap items-center gap-1" aria-label="Volume totale serie">
                      <span className="eyebrow mr-1">Volume</span>
                      {volume.map(([g, v]) => (
                        <Etichetta key={g}>
                          {etichetta(GRUPPI_MUSCOLARI, g)} {v.toLocaleString("it-IT")}
                        </Etichetta>
                      ))}
                    </div>
                  )}
                </footer>
              </section>
            );
          })}
          <Bottone variante="secondario" type="button" onClick={nuovoWorkout}>
            + Aggiungi workout
          </Bottone>
          <VolumeSettimana w={settimana.workouts} perId={perId} />
        </div>
      )}

      {selettore && (
        <ScegliEsercizi esercizi={esercizi} multiplo={selettore.tipo === "aggiungi"} onScegli={scegli} onChiudi={() => setSelettore(null)} />
      )}
      {copia && (
        <CopiaSettimana
          settimane={p.weeks.length}
          da={sett}
          onChiudi={() => setCopia(false)}
          onConferma={(verso) => {
            setP((x) => copiaSettimana(x, sett, verso));
            setCopia(false);
          }}
        />
      )}
      {progr && (
        <ApplicaProgressione
          progressioni={progressioni}
          settimane={p.weeks.length}
          onChiudi={() => setProgr(null)}
          onConferma={(prog, settimane, daPasso, esclusi) => {
            setP((x) =>
              applicaProgressione(x, { day: progr.workout.day, workoutPosition: progr.workout.position, itemPosition: progr.item.position }, prog.weeks, settimane, daPasso, esclusi),
            );
            setProgr(null);
            setMsg({ ok: "Progressione applicata: ricordati di salvare." });
          }}
        />
      )}
      {daSalvare && <SalvaModello workout={daSalvare} onChiudi={() => setDaSalvare(null)} />}
      {carica && (
        <Finestra titolo="Carica workout o blocco" onChiudi={() => setCarica(null)}>
          <ul className="divide-y divide-dolomia/60">
            {modelli.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => caricaModello(carica, m.id)} className="flex w-full justify-between px-2 py-3 text-left text-sm hover:bg-morbido">
                  <span className="font-medium text-abete">{m.name}</span>
                  <span className="text-roccia">
                    {m.kind === "block" ? "Blocco" : "Workout"} · {m.items.length} esercizi
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Finestra>
      )}
    </div>
  );
}

// Toglie le etichette dei gruppi rimasti con un solo esercizio.
function pulisciGruppi(items: VoceProgramma[]) {
  const conta = new Map<string, number>();
  for (const i of items) if (i.group_label) conta.set(i.group_label, (conta.get(i.group_label) ?? 0) + 1);
  return items.map((i) => (i.group_label && conta.get(i.group_label) === 1 ? { ...i, group_label: null, group_kind: null } : i));
}

function Cella({
  valore,
  onCambia,
  larghezza,
  etichetta: et,
  segnaposto,
  disabilitata,
}: {
  valore: string;
  onCambia: (v: string) => void;
  larghezza: string;
  etichetta: string;
  segnaposto?: string;
  disabilitata?: boolean;
}) {
  return (
    <input
      value={valore}
      disabled={disabilitata}
      onChange={(e) => onCambia(e.target.value)}
      placeholder={segnaposto}
      aria-label={et}
      className={cx("h-8 rounded-md border border-dolomia bg-carta px-2 font-mono text-xs disabled:opacity-50", larghezza)}
    />
  );
}

function CellaRecupero({ valore, onCambia }: { valore: number | null; onCambia: (s: number | null) => void }) {
  const [testo, setTesto] = useState(secondiInTesto(valore));
  return (
    <input
      value={testo}
      onChange={(e) => setTesto(e.target.value)}
      onBlur={() => {
        const s = testoInSecondi(testo);
        if (s === null && testo.trim()) setTesto(secondiInTesto(valore));
        else onCambia(s);
      }}
      placeholder="mm:ss"
      aria-label="Recupero"
      className="h-8 w-16 rounded-md border border-dolomia bg-carta px-2 font-mono text-xs"
    />
  );
}

function Icona({ titolo, onClick, children }: { titolo: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" title={titolo} aria-label={titolo} onClick={onClick} className="inline-grid size-7 place-items-center rounded-md text-roccia hover:bg-morbido hover:text-abete">
      {children}
    </button>
  );
}

function VolumeSettimana({ w, perId }: { w: WorkoutProgramma[]; perId: Map<string, EsercizioLeggero> }) {
  const v = volumePerGruppo(w.flatMap((x) => x.items.map((i) => ({ serie: i.sets ?? 0, muscoli: perId.get(i.exercise_id)?.muscoli ?? [] }))));
  if (!v.length) return null;
  const max = v[0][1];
  return (
    <section className="rounded-2xl border border-dolomia bg-carta p-5">
      <h3 className="font-display text-lg text-abete">Volume della settimana</h3>
      <p className="mb-3 text-xs text-roccia">Serie × peso del muscolo: principale 1, secondario 0,5.</p>
      <ul className="space-y-1.5">
        {v.map(([g, n]) => (
          <li key={g} className="grid grid-cols-[140px_1fr_48px] items-center gap-3 text-sm">
            <span>{etichetta(GRUPPI_MUSCOLARI, g)}</span>
            <span className="h-2 rounded-full bg-morbido">
              <span className="block h-2 rounded-full bg-abete" style={{ width: `${(n / max) * 100}%` }} />
            </span>
            <span className="text-right font-mono">{n.toLocaleString("it-IT")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function VistaColonne({ p, perId }: { p: StrutturaProgramma; perId: Map<string, EsercizioLeggero> }) {
  const chiavi = [...new Set(p.weeks.flatMap((w) => w.workouts.map((x) => `${x.day}-${x.position}`)))].sort();
  return (
    <div className="space-y-6">
      <p className="text-sm text-roccia">Confronto delle settimane per ogni workout, in sola lettura. Per modificare torna alla vista lista.</p>
      {chiavi.map((k) => {
        const [day, pos] = k.split("-").map(Number);
        const perSett = p.weeks.map((w) => w.workouts.find((x) => x.day === day && x.position === pos));
        const nome = perSett.find(Boolean)?.name;
        return (
          <section key={k} className="overflow-x-auto rounded-2xl border border-dolomia bg-carta p-4">
            <h3 className="mb-3 font-display text-lg text-abete">
              {GIORNI[day]} · {nome}
            </h3>
            <div className="grid auto-cols-[220px] grid-flow-col gap-3">
              {perSett.map((w, n) => (
                <div key={n} className="rounded-xl bg-morbido/60 p-3 text-xs">
                  <p className="eyebrow mb-2">Settimana {n + 1}</p>
                  {w ? (
                    <ul className="space-y-2">
                      {w.items.map((i) => (
                        <li key={i.id}>
                          <span className="block font-medium text-abete">{perId.get(i.exercise_id)?.name}</span>
                          <span className="font-mono text-roccia">
                            {i.sets ?? "-"}×{i.reps} {i.rir && `RIR ${i.rir}`} {i.rpe && `RPE ${i.rpe}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-roccia">–</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function CopiaSettimana({ settimane, da, onChiudi, onConferma }: { settimane: number; da: number; onChiudi: () => void; onConferma: (verso: number[]) => void }) {
  const [totale, setTotale] = useState(Math.max(settimane, da + 1));
  const [verso, setVerso] = useState<number[]>(Array.from({ length: Math.max(settimane, da + 1) }, (_, i) => i + 1).filter((n) => n > da));
  return (
    <Finestra titolo={`Copia settimana ${da}`} onChiudi={onChiudi}>
      <p className="mb-3 text-sm text-roccia">I workout delle settimane scelte vengono sostituiti da quelli della settimana {da}.</p>
      <label className="mb-4 flex items-center gap-3 text-sm">
        Durata del programma
        <input
          type="number"
          min={settimane}
          max={52}
          value={totale}
          onChange={(e) => setTotale(Math.max(settimane, Math.min(52, Number(e.target.value) || settimane)))}
          className="h-9 w-20 rounded-lg border border-dolomia bg-carta px-2"
        />
        settimane
      </label>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {Array.from({ length: totale }, (_, i) => i + 1)
          .filter((n) => n !== da)
          .map((n) => (
            <label key={n} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={verso.includes(n)}
                onChange={(e) => setVerso((v) => (e.target.checked ? [...v, n] : v.filter((x) => x !== n)))}
                className="accent-[var(--abete)]"
              />
              Sett. {n}
            </label>
          ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Bottone variante="fantasma" type="button" onClick={onChiudi}>
          Annulla
        </Bottone>
        <Bottone type="button" disabled={!verso.length} onClick={() => onConferma(verso)}>
          Copia
        </Bottone>
      </div>
    </Finestra>
  );
}

const CAMPI: [CampoProgressione, string][] = [
  ["sets", "Serie"],
  ["reps", "Rip"],
  ["rest_seconds", "Rec"],
  ["weight", "Peso"],
  ["rpe", "RPE"],
  ["rir", "RIR"],
  ["tut", "TUT"],
  ["note", "Note"],
];

function ApplicaProgressione({
  progressioni,
  settimane,
  onChiudi,
  onConferma,
}: {
  progressioni: ProgressioneLeggera[];
  settimane: number;
  onChiudi: () => void;
  onConferma: (p: ProgressioneLeggera, settimane: number[], daPasso: number, esclusi: CampoProgressione[]) => void;
}) {
  const [id, setId] = useState(progressioni[0]?.id ?? "");
  const [daPasso, setDaPasso] = useState(0);
  const [scelte, setScelte] = useState<number[]>(Array.from({ length: settimane }, (_, i) => i + 1));
  const [esclusi, setEsclusi] = useState<CampoProgressione[]>([]);
  const prog = progressioni.find((x) => x.id === id);

  if (!progressioni.length)
    return (
      <Finestra titolo="Applica progressione" onChiudi={onChiudi}>
        <p className="text-sm text-roccia">Non hai ancora progressioni. Creale in Allenamento → Progressioni.</p>
      </Finestra>
    );

  return (
    <Finestra titolo="Applica progressione" onChiudi={onChiudi}>
      <select value={id} onChange={(e) => setId(e.target.value)} className="mb-4 h-10 w-full rounded-lg border border-dolomia bg-carta px-3" aria-label="Progressione">
        {progressioni.map((x) => (
          <option key={x.id} value={x.id}>
            {x.name} ({x.weeks.length} settimane)
          </option>
        ))}
      </select>
      {prog && (
        <div className="mb-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="px-2 py-1 text-left">Passo</th>
                {CAMPI.map(([k, n]) => (
                  <th key={k} className="px-2 py-1 text-left">
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={!esclusi.includes(k)}
                        onChange={(e) => setEsclusi((x) => (e.target.checked ? x.filter((y) => y !== k) : [...x, k]))}
                        className="accent-[var(--ok)]"
                      />
                      {n}
                    </label>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono">
              {prog.weeks.map((w, n) => (
                <tr key={n} className={cx("border-t border-dolomia/60", n < daPasso && "opacity-40")}>
                  <td className="px-2 py-1">P{n + 1}</td>
                  {CAMPI.map(([k]) => (
                    <td key={k} className={cx("px-2 py-1", esclusi.includes(k) && "line-through opacity-40")}>
                      {k === "rest_seconds" ? secondiInTesto(w.rest_seconds) : String(w[k] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <label className="mb-3 flex items-center gap-2 text-sm">
        Inizia dal passo
        <select value={daPasso} onChange={(e) => setDaPasso(Number(e.target.value))} className="h-9 rounded-lg border border-dolomia bg-carta px-2">
          {prog?.weeks.map((_, n) => (
            <option key={n} value={n}>
              P{n + 1}
            </option>
          ))}
        </select>
      </label>
      <p className="mb-2 text-sm font-medium text-abete">Settimane del programma</p>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {Array.from({ length: settimane }, (_, i) => i + 1).map((n) => (
          <label key={n} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={scelte.includes(n)} onChange={(e) => setScelte((x) => (e.target.checked ? [...x, n] : x.filter((y) => y !== n)))} className="accent-[var(--abete)]" />
            Sett. {n}
          </label>
        ))}
      </div>
      <p className="mt-3 text-xs text-roccia">Si applica all&apos;esercizio nella stessa posizione dello stesso workout in ogni settimana scelta. I campi vuoti della progressione non cancellano quelli esistenti.</p>
      <div className="mt-5 flex justify-end gap-2">
        <Bottone variante="fantasma" type="button" onClick={onChiudi}>
          Annulla
        </Bottone>
        <Bottone type="button" disabled={!prog || !scelte.length} onClick={() => prog && onConferma(prog, scelte, daPasso, esclusi)}>
          Applica
        </Bottone>
      </div>
    </Finestra>
  );
}

function SalvaModello({ workout, onChiudi }: { workout: WorkoutProgramma; onChiudi: () => void }) {
  const [nome, setNome] = useState(workout.name);
  const [tipo, setTipo] = useState<"workout" | "block">("workout");
  const [msg, setMsg] = useState<{ errore?: string; ok?: string }>({});
  const [attesa, avvia] = useTransition();
  return (
    <Finestra titolo="Salva come modello" onChiudi={onChiudi}>
      <div className="space-y-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} className="h-10 w-full rounded-lg border border-dolomia bg-carta px-3" aria-label="Nome" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as "workout" | "block")} className="h-10 rounded-lg border border-dolomia bg-carta px-3" aria-label="Tipo">
          <option value="workout">Workout intero</option>
          <option value="block">Blocco (es. riscaldamento)</option>
        </select>
        <Avviso>{msg.errore}</Avviso>
        <Avviso tipo="ok">{msg.ok}</Avviso>
        <div className="flex justify-end">
          <Bottone type="button" disabled={attesa} onClick={() => avvia(async () => setMsg((await salvaWorkoutModello(nome, tipo, workout)) ?? {}))}>
            Salva
          </Bottone>
        </div>
      </div>
    </Finestra>
  );
}
