import type { GruppoMuscolare } from "@/lib/domain/catalogo";
import type { PassoProgressione, VoceProgramma } from "@/lib/domain/programmi";

export type EsercizioLeggero = {
  id: string;
  name: string;
  principale: GruppoMuscolare | "";
  muscoli: { muscle_group: GruppoMuscolare; volume: number }[];
  mio: boolean;
  video: boolean;
};
export type ProgressioneLeggera = { id: string; name: string; weeks: PassoProgressione[] };
export type ModelloWorkout = { id: string; name: string; kind: "workout" | "block"; items: Omit<VoceProgramma, "id">[] };
