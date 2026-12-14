import { describe, expect, it } from "vitest";
import {
  aggiungiSettimana,
  applicaProgressione,
  consiglioCarico,
  copiaSettimana,
  e1rm,
  eliminaSettimana,
  etichetteGruppi,
  nuovaVoce,
  prossimoWorkout,
  rangeRipetizioni,
  secondiInTesto,
  testoInSecondi,
  type StrutturaProgramma,
} from "./programmi";

let serie = 0;
const ids = () => {
  const prefisso = `g${++serie}`;
  let n = 0;
  return () => `${prefisso}-${++n}`;
};

function base(): StrutturaProgramma {
  const g = ids();
  return {
    weeks: [
      {
        id: "w1",
        position: 1,
        workouts: [
          { id: "a", day: 1, name: "A", position: 1, items: [nuovaVoce("squat", 1, g), nuovaVoce("leg-ext", 2, g)] },
          { id: "b", day: 3, name: "B", position: 1, items: [nuovaVoce("panca", 1, g)] },
        ],
      },
    ],
  };
}

describe("settimane", () => {
  it("copia la settimana 1 sulle successive con nuovi id, creando quelle mancanti", () => {
    const p = copiaSettimana(base(), 1, [2, 3], ids());
    expect(p.weeks.map((w) => w.position)).toEqual([1, 2, 3]);
    expect(p.weeks[2].workouts.map((w) => w.name)).toEqual(["A", "B"]);
    const tuttiId = p.weeks.flatMap((w) => w.workouts.flatMap((x) => [x.id, ...x.items.map((i) => i.id)]));
    expect(new Set(tuttiId).size).toBe(tuttiId.length);
  });
  it("aggiunge una settimana vuota e rinumera dopo l'eliminazione", () => {
    let p = aggiungiSettimana(aggiungiSettimana(base(), ids()), ids());
    p = eliminaSettimana(p, 2);
    expect(p.weeks.map((w) => w.position)).toEqual([1, 2]);
    expect(p.weeks[1].workouts).toEqual([]);
  });
  it("non tocca la settimana sorgente", () => {
    const b = base();
    const p = copiaSettimana(b, 1, [1, 2], ids());
    expect(p.weeks[0]).toBe(b.weeks[0]);
  });
});

describe("progressioni", () => {
  it("applica serie e RIR settimana per settimana e salta i campi esclusi o vuoti", () => {
    const p0 = copiaSettimana(base(), 1, [2, 3, 4], ids());
    const p = applicaProgressione(
      p0,
      { day: 1, workoutPosition: 1, itemPosition: 1 },
      [
        { sets: 3, rir: "2", rest_seconds: 180, note: "" },
        { sets: 4, rir: "1", rest_seconds: 180 },
        { sets: 5, rir: "0", rest_seconds: 180 },
        { sets: 2, rir: "3", rest_seconds: 180 },
      ],
      [1, 2, 3, 4],
      0,
      ["rest_seconds"],
    );
    const squat = p.weeks.map((w) => w.workouts[0].items[0]);
    expect(squat.map((i) => i.sets)).toEqual([3, 4, 5, 2]);
    expect(squat.map((i) => i.rir)).toEqual(["2", "1", "0", "3"]);
    expect(squat.every((i) => i.rest_seconds === 90)).toBe(true);
    expect(p.weeks[1].workouts[0].items[1].sets).toBe(3);
  });
  it("parte dal passo scelto", () => {
    const p0 = copiaSettimana(base(), 1, [2], ids());
    const p = applicaProgressione(p0, { day: 3, workoutPosition: 1, itemPosition: 1 }, [{ sets: 1 }, { sets: 2 }, { sets: 3 }], [1, 2], 1);
    expect(p.weeks.map((w) => w.workouts[1].items[0].sets)).toEqual([2, 3]);
  });
});

describe("formati", () => {
  it("converte il recupero", () => {
    expect(secondiInTesto(105)).toBe("01:45");
    expect(testoInSecondi("02:30")).toBe(150);
    expect(testoInSecondi("90")).toBe(90);
    expect(testoInSecondi("2:75")).toBeNull();
    expect(testoInSecondi("")).toBeNull();
  });
  it("etichetta le superserie", () => {
    const e = etichetteGruppi([
      { id: "x", group_label: "D", position: 2 },
      { id: "y", group_label: "D", position: 3 },
      { id: "z", group_label: null, position: 1 },
    ]);
    expect([e.get("x"), e.get("y"), e.get("z")]).toEqual(["D1", "D2", undefined]);
  });
  it("legge i range di ripetizioni", () => {
    expect(rangeRipetizioni("8-10")).toEqual({ min: 8, max: 10 });
    expect(rangeRipetizioni("12-X")).toEqual({ min: 12, max: null });
    expect(rangeRipetizioni("6")).toEqual({ min: 6, max: 6 });
    expect(rangeRipetizioni("20 totali")).toBeNull();
  });
});

describe("carichi", () => {
  it("stima il massimale con Epley", () => {
    expect(e1rm(100, 5)).toBe(116.7);
    expect(e1rm(100, 1)).toBe(100);
    expect(e1rm(100, 15)).toBeNull();
    expect(e1rm(null, 5)).toBeNull();
  });
  it("consiglia il carico rispetto al range", () => {
    expect(consiglioCarico("8-10", 12)).toBe("sali");
    expect(consiglioCarico("8-10", 6)).toBe("scendi");
    expect(consiglioCarico("8-10", 9)).toBe("ok");
    expect(consiglioCarico("12-X", 20)).toBe("ok");
  });
});

describe("app cliente", () => {
  it("trova il prossimo allenamento in ordine di settimana e giorno", () => {
    const p = copiaSettimana(base(), 1, [2], ids());
    expect(prossimoWorkout(p, new Set())?.workout.id).toBe("a");
    expect(prossimoWorkout(p, new Set(["a"]))?.workout.id).toBe("b");
    const dopo = prossimoWorkout(p, new Set(["a", "b"]));
    expect(dopo?.week.position).toBe(2);
    expect(dopo?.workout.name).toBe("A");
    const tutti = new Set(p.weeks.flatMap((w) => w.workouts.map((x) => x.id)));
    expect(prossimoWorkout(p, tutti)).toBeNull();
  });
});
