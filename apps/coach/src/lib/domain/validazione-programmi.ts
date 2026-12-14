import { z } from "zod";
import { LIVELLI, TIPOLOGIE_PROGRAMMA } from "./programmi";

const testoCorto = z.string().max(120).default("");

export const schemaVoce = z.object({
  id: z.uuid(),
  exercise_id: z.uuid(),
  position: z.number().int().min(1),
  group_label: z.string().max(4).nullable().default(null),
  group_kind: z.enum(["superset", "circuit", "alternative"]).nullable().default(null),
  set_type: z.enum(["reps", "time", "ramping"]).default("reps"),
  sets: z.number().int().min(0).max(50).nullable(),
  reps: testoCorto,
  rest_seconds: z.number().int().min(0).max(3600).nullable(),
  weight: testoCorto,
  rpe: testoCorto,
  rir: testoCorto,
  tut: testoCorto,
  note: z.string().max(1000).default(""),
});

export const schemaStruttura = z.object({
  weeks: z
    .array(
      z.object({
        id: z.uuid(),
        position: z.number().int().min(1),
        workouts: z.array(
          z.object({
            id: z.uuid(),
            day: z.number().int().min(1).max(7),
            name: z.string().max(120).default(""),
            position: z.number().int().min(1),
            items: z.array(schemaVoce).max(60),
          }),
        ).max(14),
      }),
    )
    .max(52),
});

export const schemaInfoProgramma = z.object({
  name: z.string().trim().min(1, "Dai un nome al programma.").max(120),
  level: z.enum(Object.keys(LIVELLI) as [keyof typeof LIVELLI]),
  kind: z.enum(Object.keys(TIPOLOGIE_PROGRAMMA) as [keyof typeof TIPOLOGIE_PROGRAMMA]),
  description: z.string().max(4000).default(""),
  folder: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : null), z.string().max(60).nullable()),
  is_template: z.boolean(),
});

export const schemaPassi = z
  .array(
    z.object({
      set_type: z.enum(["reps", "time", "ramping"]).default("reps"),
      sets: z.number().int().min(0).max(50).nullable(),
      reps: testoCorto,
      rest_seconds: z.number().int().min(0).max(3600).nullable(),
      weight: testoCorto,
      rpe: testoCorto,
      rir: testoCorto,
      tut: testoCorto,
      note: z.string().max(1000).default(""),
    }),
  )
  .min(1, "Serve almeno una settimana.")
  .max(52);
