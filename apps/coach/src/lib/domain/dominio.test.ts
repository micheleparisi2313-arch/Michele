import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { youtubeEmbed, youtubeId } from "./youtube";
import { muscoliValidi, volumePerGruppo } from "./volume";
import { bmi, eta, giorniAllaScadenza, iniziali } from "./clienti";
import { muscoliDaForm, schemaAzione, schemaCliente, schemaEsercizio } from "./validazione";
import { ATTREZZATURE, GRUPPI_MUSCOLARI, PATTERN, TIPI_MOVIMENTO } from "./catalogo";
import { percorsoSicuro } from "../redirect-sicuro";

describe("youtube", () => {
  it.each([
    ["https://youtu.be/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("riconosce %s", (url, id) => expect(youtubeId(url)).toBe(id));

  it.each(["https://vimeo.com/123", "non è un link", "https://youtube.com/watch?v=corto", "https://evil.com/watch?v=dQw4w9WgXcQ"])(
    "rifiuta %s",
    (url) => expect(youtubeId(url)).toBeNull(),
  );

  it("incorpora senza cookie", () => {
    expect(youtubeEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });
});

describe("volume", () => {
  it("conta principale 1 e secondario 0,5", () => {
    const r = volumePerGruppo([
      { serie: 4, muscoli: [{ muscle_group: "chest", volume: 1 }, { muscle_group: "triceps", volume: 0.5 }] },
      { serie: 3, muscoli: [{ muscle_group: "triceps", volume: 1 }] },
      { serie: 0, muscoli: [{ muscle_group: "quads", volume: 1 }] },
    ]);
    expect(Object.fromEntries(r)).toEqual({ chest: 4, triceps: 5 });
  });

  it("richiede un solo muscolo principale", () => {
    expect(muscoliValidi([])).toMatch(/principale/);
    expect(muscoliValidi([{ muscle_group: "chest", volume: 1 }, { muscle_group: "lats", volume: 1 }])).toMatch(/principale/);
    expect(muscoliValidi([{ muscle_group: "chest", volume: 1 }, { muscle_group: "chest", volume: 0.5 }])).toMatch(/due volte/);
    expect(muscoliValidi([{ muscle_group: "chest", volume: 1 }, { muscle_group: "triceps", volume: 0.5 }])).toBeNull();
  });
});

describe("clienti", () => {
  const oggi = new Date(2026, 11, 14);
  it("calcola l'età rispetto al compleanno", () => {
    expect(eta("1998-12-15", oggi)).toBe(27);
    expect(eta("1998-12-14", oggi)).toBe(28);
  });
  it("calcola il BMI", () => {
    expect(bmi(65, 173)).toBe(21.7);
    expect(bmi(null, 173)).toBeNull();
  });
  it("conta i giorni alla scadenza", () => {
    expect(giorniAllaScadenza("2026-12-24", oggi)).toBe(10);
    expect(giorniAllaScadenza("2026-10-31", oggi)).toBe(-44);
    expect(giorniAllaScadenza(null, oggi)).toBeNull();
  });
  it("prende le iniziali", () => expect(iniziali({ first_name: "giulia", last_name: "rossi" })).toBe("GR"));
});

describe("validazione", () => {
  const base = {
    first_name: " Giulia ",
    last_name: "Rossi",
    email: "Giulia@Test.it ",
    birth_date: "1998-05-10",
    sex: "F",
    language: "it",
    phone: "",
    city: "",
    address: "",
    tax_code: "",
    height_cm: "168,5",
    chat_enabled: true,
    skip_signup_automations: false,
  };
  it("normalizza il cliente", () => {
    const r = schemaCliente.parse(base);
    expect(r).toMatchObject({ first_name: "Giulia", email: "giulia@test.it", phone: null, height_cm: 168.5 });
  });
  it("rifiuta email e date sbagliate", () => {
    expect(schemaCliente.safeParse({ ...base, email: "no" }).success).toBe(false);
    expect(schemaCliente.safeParse({ ...base, birth_date: "10/05/1998" }).success).toBe(false);
    expect(schemaCliente.safeParse({ ...base, sex: "Z" }).success).toBe(false);
  });
  it("legge un'azione con importo", () => {
    expect(schemaAzione.parse({ title: "Fai pagare", amount: "80", due_date: "", action_type_id: "", status: "todo" })).toMatchObject({
      amount: 80,
      due_date: null,
      action_type_id: null,
    });
  });
  it("legge i muscoli dal form senza doppioni", () => {
    const fd = new FormData();
    fd.set("principale", "lats");
    for (const g of ["biceps", "lats", "traps", "biceps"]) fd.append("secondari", g);
    expect(muscoliDaForm(fd)).toEqual([
      { muscle_group: "lats", volume: 1 },
      { muscle_group: "biceps", volume: 0.5 },
      { muscle_group: "traps", volume: 0.5 },
    ]);
  });
  it("valida l'esercizio", () => {
    const ok = { name: "Trazioni", movement_type: "compound", equipment: "machine", pattern: "", muscoli: [{ muscle_group: "lats", volume: 1 }] };
    expect(schemaEsercizio.safeParse(ok).success).toBe(true);
    expect(schemaEsercizio.safeParse({ ...ok, muscoli: [] }).success).toBe(false);
    expect(schemaEsercizio.safeParse({ ...ok, equipment: "slitta" }).success).toBe(false);
  });
});

describe("percorsi di ritorno", () => {
  it("accetta solo percorsi interni", () => {
    expect(percorsoSicuro("/coach/clienti", "/x")).toBe("/coach/clienti");
    expect(percorsoSicuro("//evil.com", "/x")).toBe("/x");
    expect(percorsoSicuro("https://evil.com", "/x")).toBe("/x");
    expect(percorsoSicuro("/\\evil.com", "/x")).toBe("/x");
    expect(percorsoSicuro(null, "/x")).toBe("/x");
  });
});

describe("libreria di base", () => {
  const righe = JSON.parse(readFileSync(new URL("../../../supabase/seed/base-exercises.json", import.meta.url), "utf8")) as [
    string,
    string,
    string,
    string | null,
    string,
    string[],
  ][];
  const migrazione = readFileSync(new URL("../../../supabase/migrations/20261214000100_fondamenta.sql", import.meta.url), "utf8");

  it("usa solo chiavi del catalogo", () => {
    for (const [nome, mov, att, pat, princ, sec] of righe) {
      expect(TIPI_MOVIMENTO, nome).toHaveProperty(mov);
      expect(ATTREZZATURE, nome).toHaveProperty(att);
      if (pat) expect(PATTERN, nome).toHaveProperty(pat);
      for (const g of [princ, ...sec]) expect(GRUPPI_MUSCOLARI, nome).toHaveProperty(g);
      expect(sec, nome).not.toContain(princ);
    }
  });
  it("non ha nomi doppi", () => {
    const nomi = righe.map((r) => r[0].toLowerCase());
    expect(new Set(nomi).size).toBe(nomi.length);
  });
  it("il catalogo coincide con i vincoli del database", () => {
    for (const k of [...Object.keys(GRUPPI_MUSCOLARI), ...Object.keys(TIPI_MOVIMENTO), ...Object.keys(ATTREZZATURE), ...Object.keys(PATTERN)])
      expect(migrazione).toContain(`'${k}'`);
  });
});
