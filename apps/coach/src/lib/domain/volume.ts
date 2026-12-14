import type { GruppoMuscolare } from "./catalogo";

// Volume per gruppo muscolare: serie × peso (1 muscolo principale, 0,5 secondario).
export type MuscoloEsercizio = { muscle_group: GruppoMuscolare; volume: number };

export function volumePerGruppo(voci: { serie: number; muscoli: MuscoloEsercizio[] }[]) {
  const tot = new Map<GruppoMuscolare, number>();
  for (const v of voci) {
    if (!Number.isFinite(v.serie) || v.serie <= 0) continue;
    for (const m of v.muscoli) tot.set(m.muscle_group, (tot.get(m.muscle_group) ?? 0) + v.serie * m.volume);
  }
  return [...tot.entries()].sort((a, b) => b[1] - a[1]);
}

// Un esercizio ha esattamente un muscolo principale e i secondari senza doppioni.
export function muscoliValidi(muscoli: MuscoloEsercizio[]): string | null {
  const principali = muscoli.filter((m) => m.volume === 1);
  if (principali.length !== 1) return "Scegli un solo gruppo muscolare principale.";
  const visti = new Set<string>();
  for (const m of muscoli) {
    if (visti.has(m.muscle_group)) return "Lo stesso gruppo muscolare compare due volte.";
    visti.add(m.muscle_group);
  }
  return null;
}
