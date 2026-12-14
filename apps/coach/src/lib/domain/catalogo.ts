// Cataloghi della libreria esercizi: chiavi salvate nel database ed etichette in italiano.
// Le chiavi devono restare allineate ai vincoli "check" della migrazione 20261214000100.

export const GRUPPI_MUSCOLARI = {
  abductors: "Abduttori",
  abs: "Addome",
  adductors: "Adduttori",
  forearms: "Avambracci",
  biceps: "Bicipiti",
  cardio: "Cardio",
  circuits: "Circuiti",
  conditioning: "Condizionamento",
  lats: "Dorsali",
  hamstrings: "Femorali",
  glutes: "Glutei",
  mobility: "Mobilità e attivazione",
  chest: "Pettorali",
  calves: "Polpacci",
  quads: "Quadricipiti",
  shoulders: "Spalle",
  total_body: "Total body",
  traps: "Trapezi",
  triceps: "Tricipiti",
} as const;

export const TIPI_MOVIMENTO = {
  compound: "Multiarticolare",
  isolation: "Isolamento",
  core: "Core",
  cardio: "Cardio",
  mobility: "Mobilità e stretching",
} as const;

export const ATTREZZATURE = {
  barbell: "Bilanciere",
  dumbbell_kettlebell: "Manubri e kettlebell",
  machine: "Macchinario",
  cable: "Cavi",
  bodyweight: "Corpo libero",
  other: "Altro",
} as const;

export const PATTERN = {
  squat: "Squat",
  hinge: "Hip hinge (stacco)",
  lunge: "Affondo",
  horizontal_push: "Spinta orizzontale",
  vertical_push: "Spinta verticale",
  horizontal_pull: "Tirata orizzontale",
  vertical_pull: "Tirata verticale",
  carry: "Trasporto",
  rotation: "Rotazione",
  anti_rotation: "Anti-rotazione e stabilizzazione",
} as const;

export const SESSI = { M: "Uomo", F: "Donna", X: "Altro" } as const;

export const STATI_AZIONE = {
  todo: "Da fare",
  in_progress: "In corso",
  waiting: "In attesa",
  done: "Completata",
} as const;

export const SEZIONI_CLINICHE = {
  patologica: "Anamnesi patologica",
  alimentare: "Anamnesi alimentare",
  personale: "Anamnesi personale",
  familiare: "Anamnesi familiare",
  terapie: "Terapie",
  allergeni: "Allergeni",
} as const;

export type GruppoMuscolare = keyof typeof GRUPPI_MUSCOLARI;
export type TipoMovimento = keyof typeof TIPI_MOVIMENTO;
export type Attrezzatura = keyof typeof ATTREZZATURE;
export type Pattern = keyof typeof PATTERN;
export type Sesso = keyof typeof SESSI;
export type StatoAzione = keyof typeof STATI_AZIONE;
export type SezioneClinica = keyof typeof SEZIONI_CLINICHE;

export const chiavi = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];

export function etichetta<T extends Record<string, string>>(catalogo: T, chiave: string | null | undefined): string {
  if (!chiave) return "";
  return (catalogo as Record<string, string>)[chiave] ?? chiave;
}
