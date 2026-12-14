"use client";
import { useMemo, useState } from "react";
import { Bottone, INPUT } from "@/components/ui";
import { GRUPPI_MUSCOLARI, etichetta } from "@/lib/domain/catalogo";
import type { EsercizioLeggero } from "./tipi";

// Finestra di scelta esercizi: ricerca, filtro per gruppo, selezione multipla nell'ordine dei clic.
export function ScegliEsercizi({
  esercizi,
  multiplo = true,
  onScegli,
  onChiudi,
}: {
  esercizi: EsercizioLeggero[];
  multiplo?: boolean;
  onScegli: (ids: string[]) => void;
  onChiudi: () => void;
}) {
  const [q, setQ] = useState("");
  const [gruppo, setGruppo] = useState("");
  const [mie, setMie] = useState(false);
  const [scelti, setScelti] = useState<string[]>([]);
  const filtrati = useMemo(() => {
    const t = q.trim().toLowerCase();
    return esercizi
      .filter((e) => (!t || e.name.toLowerCase().includes(t)) && (!gruppo || e.principale === gruppo) && (!mie || e.mio))
      .slice(0, 200);
  }, [esercizi, q, gruppo, mie]);

  const tocca = (id: string) => {
    if (!multiplo) return onScegli([id]);
    setScelti((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  return (
    <Finestra titolo={multiplo ? "Aggiungi esercizi" : "Sostituisci esercizio"} onChiudi={onChiudi}>
      <div className="flex flex-wrap gap-2">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca" className={`${INPUT} min-w-40 flex-1`} aria-label="Cerca esercizio" />
        <select value={gruppo} onChange={(e) => setGruppo(e.target.value)} className={`${INPUT} w-auto`} aria-label="Gruppo muscolare">
          <option value="">Tutti i gruppi</option>
          {Object.entries(GRUPPI_MUSCOLARI).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={mie} onChange={(e) => setMie(e.target.checked)} className="accent-[var(--abete)]" />
          Creati da me
        </label>
      </div>
      <ul className="mt-3 max-h-[50vh] divide-y divide-dolomia/60 overflow-y-auto rounded-lg border border-dolomia">
        {filtrati.map((e) => {
          const n = scelti.indexOf(e.id);
          return (
            <li key={e.id}>
              <button type="button" onClick={() => tocca(e.id)} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-morbido">
                <span className="grid size-6 shrink-0 place-items-center rounded-full border border-dolomia font-mono text-xs">{n >= 0 ? n + 1 : ""}</span>
                <span className="flex-1">
                  <span className="font-medium text-abete">{e.name}</span>
                  <span className="block text-xs text-roccia">
                    {etichetta(GRUPPI_MUSCOLARI, e.principale)}
                    {e.video && " · ▶ video"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {filtrati.length === 0 && <li className="px-3 py-6 text-center text-sm text-roccia">Nessun esercizio.</li>}
      </ul>
      {multiplo && (
        <div className="mt-4 flex justify-end gap-2">
          <Bottone variante="fantasma" type="button" onClick={onChiudi}>
            Annulla
          </Bottone>
          <Bottone type="button" disabled={!scelti.length} onClick={() => onScegli(scelti)}>
            Aggiungi ({scelti.length})
          </Bottone>
        </div>
      )}
    </Finestra>
  );
}

export function Finestra({ titolo, onChiudi, children }: { titolo: string; onChiudi: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={titolo} onClick={onChiudi}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-carta p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-medium text-abete">{titolo}</h2>
          <button type="button" onClick={onChiudi} className="text-2xl leading-none text-roccia" aria-label="Chiudi">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
