"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Avviso, Bottone, Campo, INPUT, Selezione, cx } from "@/components/ui";
import { LIVELLI, TIPI_SERIE, secondiInTesto, testoInSecondi, type PassoProgressione } from "@/lib/domain/programmi";
import { salvaProgressione } from "@/lib/azioni/programmi";

const VUOTO: PassoProgressione = { set_type: "reps", sets: 3, reps: "8-10", rest_seconds: 90, weight: "", rpe: "", rir: "2", tut: "", note: "" };

export function EditorProgressione({
  id,
  iniziale,
}: {
  id: string | null;
  iniziale: { name: string; level: string; folder: string | null; weeks: PassoProgressione[] };
}) {
  const router = useRouter();
  const [nome, setNome] = useState(iniziale.name);
  const [livello, setLivello] = useState(iniziale.level);
  const [cartella, setCartella] = useState(iniziale.folder ?? "");
  const [passi, setPassi] = useState<PassoProgressione[]>(iniziale.weeks.length ? iniziale.weeks : [VUOTO]);
  const [msg, setMsg] = useState<{ errore?: string; ok?: string }>({});
  const [inCorso, avvia] = useTransition();

  const cambia = (n: number, campi: Partial<PassoProgressione>) => setPassi((x) => x.map((p, i) => (i === n ? { ...p, ...campi } : p)));

  function salva() {
    avvia(async () => {
      const r = await salvaProgressione(id, { name: nome, level: livello, folder: cartella.trim() || null, weeks: passi });
      setMsg(r ?? {});
      if (r?.id && !id) router.push(`/coach/progressioni/${r.id}`);
      else router.refresh();
    });
  }

  const cella = "border-b border-dolomia px-2 py-2";
  const input = cx(INPUT, "h-9 min-w-0 px-2 text-sm");

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo etichetta="Nome" nome="name" obbligatorio value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Es. Fondamentale 9 settimane" />
        <Selezione etichetta="Livello" nome="level" opzioni={LIVELLI} value={livello} onChange={(e) => setLivello(e.target.value)} />
        <Campo etichetta="Cartella" nome="folder" value={cartella} onChange={(e) => setCartella(e.target.value)} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-dolomia bg-carta">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="font-mono text-xs uppercase text-roccia">
            <tr>
              {["", "Tipo", "Serie", "Rip/tempo", "Rec", "Peso", "RPE", "RIR", "TUT", "Nota", ""].map((t, i) => (
                <th key={i} className={cella}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {passi.map((p, n) => (
              <tr key={n}>
                <td className={cx(cella, "font-mono text-abete")}>P{n + 1}</td>
                <td className={cella}>
                  <select className={input} value={p.set_type} aria-label="Tipo" onChange={(e) => cambia(n, { set_type: e.target.value as PassoProgressione["set_type"] })}>
                    {Object.entries(TIPI_SERIE).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </td>
                <td className={cella}>
                  <input className={cx(input, "w-14")} inputMode="numeric" aria-label="Serie" value={p.sets ?? ""} onChange={(e) => cambia(n, { sets: e.target.value === "" ? null : Math.min(50, Number(e.target.value.replace(/\D/g, ""))) })} />
                </td>
                <td className={cella}>
                  <input className={cx(input, "w-20")} aria-label="Ripetizioni o tempo" value={p.reps} onChange={(e) => cambia(n, { reps: e.target.value })} />
                </td>
                <td className={cella}>
                  <input
                    className={cx(input, "w-16")}
                    aria-label="Recupero mm:ss"
                    placeholder="mm:ss"
                    defaultValue={secondiInTesto(p.rest_seconds)}
                    key={`rec-${n}-${p.rest_seconds}`}
                    onBlur={(e) => cambia(n, { rest_seconds: testoInSecondi(e.target.value) })}
                  />
                </td>
                {(["weight", "rpe", "rir", "tut"] as const).map((k) => (
                  <td key={k} className={cella}>
                    <input className={cx(input, k === "tut" ? "w-20" : "w-14")} aria-label={k} value={p[k]} onChange={(e) => cambia(n, { [k]: e.target.value })} />
                  </td>
                ))}
                <td className={cella}>
                  <input className={cx(input, "w-48")} aria-label="Nota" value={p.note} onChange={(e) => cambia(n, { note: e.target.value })} />
                </td>
                <td className={cx(cella, "whitespace-nowrap")}>
                  <button type="button" className="px-1 text-roccia hover:text-abete" title="Copia settimana" onClick={() => setPassi((x) => [...x.slice(0, n + 1), { ...x[n] }, ...x.slice(n + 1)])}>
                    Copia
                  </button>
                  <button
                    type="button"
                    className="px-1 text-roccia hover:text-larice disabled:opacity-30"
                    title="Elimina settimana"
                    disabled={passi.length === 1}
                    onClick={() => setPassi((x) => x.filter((_, i) => i !== n))}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Bottone type="button" variante="secondario" onClick={() => setPassi((x) => [...x, { ...x[x.length - 1] }])} disabled={passi.length >= 52}>
          Aggiungi settimana
        </Bottone>
        <Bottone type="button" onClick={salva} disabled={inCorso}>
          {inCorso ? "Un momento…" : "Salva progressione"}
        </Bottone>
        <span className="text-xs text-roccia">Ogni nuova settimana parte come copia dell&apos;ultima: cambi solo quello che progredisce.</span>
      </div>
      <Avviso>{msg.errore}</Avviso>
      <Avviso tipo="ok">{msg.ok}</Avviso>
    </div>
  );
}
