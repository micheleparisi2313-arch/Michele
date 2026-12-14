// Logica pura dell'editor programmi e dell'app cliente (testata in programmi.test.ts).

export type TipoSerie = "reps" | "time" | "ramping";
export type TipoGruppo = "superset" | "circuit" | "alternative";

export type VoceProgramma = {
  id: string;
  exercise_id: string;
  position: number;
  group_label: string | null;
  group_kind: TipoGruppo | null;
  set_type: TipoSerie;
  sets: number | null;
  reps: string;
  rest_seconds: number | null;
  weight: string;
  rpe: string;
  rir: string;
  tut: string;
  note: string;
};
export type WorkoutProgramma = { id: string; day: number; name: string; position: number; items: VoceProgramma[] };
export type SettimanaProgramma = { id: string; position: number; workouts: WorkoutProgramma[] };
export type StrutturaProgramma = { weeks: SettimanaProgramma[] };

export type PassoProgressione = Pick<VoceProgramma, "set_type" | "sets" | "reps" | "rest_seconds" | "weight" | "rpe" | "rir" | "tut" | "note">;
export type CampoProgressione = keyof PassoProgressione;

export const LIVELLI = { beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzato", competitive: "Agonista" } as const;
export const TIPOLOGIE_PROGRAMMA = { bodybuilding: "Body building", powerlifting: "Powerlifting", fitness: "Fitness", other: "Altro" } as const;
export const STATI_PROGRAMMA = { draft: "Bozza", active: "In corso", completed: "Concluso", archived: "Archiviato" } as const;
export const TIPI_SERIE = { reps: "Ripetizioni", time: "A tempo", ramping: "Ramping" } as const;
export const GIORNI = ["", "Giorno 1", "Giorno 2", "Giorno 3", "Giorno 4", "Giorno 5", "Giorno 6", "Giorno 7"];

type GeneraId = () => string;
const uuid: GeneraId = () => crypto.randomUUID();

export function nuovaVoce(exercise_id: string, position: number, id: GeneraId = uuid): VoceProgramma {
  return {
    id: id(),
    exercise_id,
    position,
    group_label: null,
    group_kind: null,
    set_type: "reps",
    sets: 3,
    reps: "8-10",
    rest_seconds: 90,
    weight: "",
    rpe: "",
    rir: "2",
    tut: "",
    note: "",
  };
}

// Copia profonda di un workout con nuovi id (per copiare settimane o caricare modelli).
export function clonaWorkout(w: WorkoutProgramma, id: GeneraId = uuid): WorkoutProgramma {
  return { ...w, id: id(), items: w.items.map((i) => ({ ...i, id: id() })) };
}

export function aggiungiSettimana(p: StrutturaProgramma, id: GeneraId = uuid): StrutturaProgramma {
  return { weeks: [...p.weeks, { id: id(), position: p.weeks.length + 1, workouts: [] }] };
}

export function rinumeraSettimane(p: StrutturaProgramma): StrutturaProgramma {
  return { weeks: p.weeks.map((w, i) => ({ ...w, position: i + 1 })) };
}

export function eliminaSettimana(p: StrutturaProgramma, position: number): StrutturaProgramma {
  return rinumeraSettimane({ weeks: p.weeks.filter((w) => w.position !== position) });
}

// "Copia settimana N" su altre settimane (che vengono create se mancano), sostituendone i workout.
export function copiaSettimana(p: StrutturaProgramma, da: number, verso: number[], id: GeneraId = uuid): StrutturaProgramma {
  const sorgente = p.weeks.find((w) => w.position === da);
  if (!sorgente) return p;
  let weeks = [...p.weeks];
  const max = Math.max(weeks.length, ...verso);
  while (weeks.length < max) weeks.push({ id: id(), position: weeks.length + 1, workouts: [] });
  weeks = weeks.map((w) =>
    verso.includes(w.position) && w.position !== da ? { ...w, workouts: sorgente.workouts.map((x) => clonaWorkout(x, id)) } : w,
  );
  return { weeks };
}

// Applica una progressione a un esercizio: la voce nella stessa posizione (stesso giorno e ordine)
// di ogni settimana scelta riceve il passo corrispondente. I campi esclusi o vuoti restano com'erano.
export function applicaProgressione(
  p: StrutturaProgramma,
  rif: { day: number; workoutPosition: number; itemPosition: number },
  passi: Partial<PassoProgressione>[],
  settimane: number[],
  daPasso = 0,
  esclusi: CampoProgressione[] = [],
): StrutturaProgramma {
  const ordinate = [...settimane].sort((a, b) => a - b);
  return {
    weeks: p.weeks.map((w) => {
      const idx = ordinate.indexOf(w.position);
      const passo = idx >= 0 ? passi[daPasso + idx] : undefined;
      if (!passo) return w;
      return {
        ...w,
        workouts: w.workouts.map((wo) =>
          wo.day !== rif.day || wo.position !== rif.workoutPosition
            ? wo
            : {
                ...wo,
                items: wo.items.map((it) => {
                  if (it.position !== rif.itemPosition) return it;
                  const nuovo = { ...it };
                  for (const [k, v] of Object.entries(passo) as [CampoProgressione, unknown][]) {
                    if (esclusi.includes(k) || v === "" || v === null || v === undefined) continue;
                    (nuovo as Record<string, unknown>)[k] = v;
                  }
                  return nuovo;
                }),
              },
        ),
      };
    }),
  };
}

// Etichette di superserie e circuiti: D1, D2... nell'ordine.
export function etichetteGruppi(items: Pick<VoceProgramma, "id" | "group_label" | "position">[]) {
  const conta = new Map<string, number>();
  const out = new Map<string, string>();
  for (const it of [...items].sort((a, b) => a.position - b.position)) {
    if (!it.group_label) continue;
    const n = (conta.get(it.group_label) ?? 0) + 1;
    conta.set(it.group_label, n);
    out.set(it.id, `${it.group_label}${n}`);
  }
  return out;
}

// Recupero: secondi <-> "mm:ss"
export function secondiInTesto(s: number | null | undefined): string {
  if (s == null) return "";
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
export function testoInSecondi(t: string): number | null {
  const v = t.trim();
  if (!v) return null;
  const m = v.match(/^(\d{1,3}):([0-5]\d)$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  return /^\d+$/.test(v) ? Number(v) : null;
}

// Massimale stimato (formula di Epley). Sopra le 12 ripetizioni la stima non è affidabile.
export function e1rm(kg: number | null | undefined, reps: number | null | undefined): number | null {
  if (!kg || !reps || reps < 1 || reps > 12) return null;
  if (reps === 1) return kg;
  return Math.round(kg * (1 + reps / 30) * 10) / 10;
}

// Range di ripetizioni prescritto: "8-10" -> {min 8, max 10}; "12-X" -> {min 12, max null}
export function rangeRipetizioni(reps: string): { min: number; max: number | null } | null {
  const m = reps.trim().match(/^(\d+)(?:\s*-\s*(\d+|x))?$/i);
  if (!m) return null;
  const min = Number(m[1]);
  if (!m[2]) return { min, max: min };
  return { min, max: /x/i.test(m[2]) ? null : Number(m[2]) };
}

// Suggerimento sul carico dopo una serie: sopra il range si sale, sotto si scende.
export function consiglioCarico(reps: string, fatte: number | null | undefined): "sali" | "scendi" | "ok" | null {
  const r = rangeRipetizioni(reps);
  if (!r || fatte == null) return null;
  if (r.max !== null && fatte > r.max) return "sali";
  if (fatte < r.min) return "scendi";
  return "ok";
}

// Quale allenamento tocca al cliente: il primo (per settimana, giorno, ordine) non ancora fatto.
export function prossimoWorkout(
  p: StrutturaProgramma,
  fatti: Set<string>,
): { week: SettimanaProgramma; workout: WorkoutProgramma } | null {
  for (const week of [...p.weeks].sort((a, b) => a.position - b.position))
    for (const workout of [...week.workouts].sort((a, b) => a.day - b.day || a.position - b.position))
      if (!fatti.has(workout.id)) return { week, workout };
  return null;
}

export function contaWorkout(p: StrutturaProgramma) {
  return p.weeks.reduce((n, w) => n + w.workouts.length, 0);
}
