import { z } from "zod";
import { chiavi, ATTREZZATURE, GRUPPI_MUSCOLARI, PATTERN, SESSI, STATI_AZIONE, TIPI_MOVIMENTO } from "./catalogo";
import { muscoliValidi } from "./volume";

const vuotoANull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v);
const enumDa = <T extends object>(o: T) => z.enum(chiavi(o) as [keyof T & string, ...(keyof T & string)[]]);

export const schemaCliente = z.object({
  first_name: z.string().trim().min(1, "Il nome è obbligatorio."),
  last_name: z.string().trim().min(1, "Il cognome è obbligatorio."),
  email: z.string().trim().toLowerCase().email("Email non valida."),
  birth_date: z.iso.date("Data di nascita non valida."),
  sex: enumDa(SESSI),
  language: z.enum(["it", "en", "de"]).default("it"),
  phone: z.preprocess(vuotoANull, z.string().max(40).nullable()),
  city: z.preprocess(vuotoANull, z.string().max(80).nullable()),
  address: z.preprocess(vuotoANull, z.string().max(200).nullable()),
  tax_code: z.preprocess(vuotoANull, z.string().max(20).nullable()),
  height_cm: z.preprocess(
    (v) => (v === "" || v == null ? null : Number(String(v).replace(",", "."))),
    z.number().min(50, "Altezza non valida.").max(260, "Altezza non valida.").nullable(),
  ),
  chat_enabled: z.boolean(),
  skip_signup_automations: z.boolean(),
});

export const schemaAzione = z.object({
  title: z.string().trim().min(1, "Scrivi cosa fare."),
  action_type_id: z.preprocess(vuotoANull, z.uuid().nullable()),
  status: enumDa(STATI_AZIONE).default("todo"),
  due_date: z.preprocess(vuotoANull, z.iso.date().nullable()),
  amount: z.preprocess(
    (v) => (v === "" || v == null ? null : Number(String(v).replace(",", "."))),
    z.number().min(0).nullable(),
  ),
});

export const schemaEsercizio = z
  .object({
    name: z.string().trim().min(2, "Il nome è obbligatorio."),
    description: z.string().trim().max(2000).default(""),
    movement_type: enumDa(TIPI_MOVIMENTO),
    equipment: enumDa(ATTREZZATURE),
    pattern: z.preprocess(vuotoANull, enumDa(PATTERN).nullable()),
    muscoli: z
      .array(z.object({ muscle_group: enumDa(GRUPPI_MUSCOLARI), volume: z.union([z.literal(1), z.literal(0.5)]) }))
      .min(1, "Scegli il gruppo muscolare principale."),
  })
  .superRefine((v, ctx) => {
    const e = muscoliValidi(v.muscoli);
    if (e) ctx.addIssue({ code: "custom", message: e, path: ["muscoli"] });
  });

export function primoErrore(e: z.ZodError) {
  return e.issues[0]?.message ?? "Dati non validi.";
}

// Legge i muscoli dal form: un campo "principale" e più campi "secondari".
export function muscoliDaForm(fd: FormData) {
  const principale = String(fd.get("principale") ?? "");
  const secondari = fd.getAll("secondari").map(String).filter((g) => g && g !== principale);
  return [
    ...(principale ? [{ muscle_group: principale, volume: 1 }] : []),
    ...[...new Set(secondari)].map((g) => ({ muscle_group: g, volume: 0.5 })),
  ];
}
