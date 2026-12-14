import { AreaTesto, Campo, Selezione } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { ATTREZZATURE, GRUPPI_MUSCOLARI, PATTERN, TIPI_MOVIMENTO } from "@/lib/domain/catalogo";
import type { StatoForm } from "@/lib/form";
import type { Esercizio } from "@/lib/tipi";

export function FormEsercizio({ azione, esercizio }: { azione: (s: StatoForm, fd: FormData) => Promise<StatoForm>; esercizio?: Esercizio }) {
  const e = esercizio;
  const principale = e?.exercise_muscles.find((m) => m.volume === 1)?.muscle_group ?? "";
  const secondari = new Set(e?.exercise_muscles.filter((m) => m.volume !== 1).map((m) => m.muscle_group));
  return (
    <FormAzione azione={azione} etichetta={e ? "Salva esercizio" : "Crea esercizio"}>
      <Campo etichetta="Nome" nome="name" defaultValue={e?.name} obbligatorio placeholder="Es. Trazioni assistite presa neutra" />
      <AreaTesto etichetta="Descrizione ed esecuzione" nome="description" defaultValue={e?.description} rows={4} placeholder="3-5 frasi, in seconda persona." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Selezione etichetta="Tipo di movimento" nome="movement_type" opzioni={TIPI_MOVIMENTO} vuota="Scegli" defaultValue={e?.movement_type ?? ""} obbligatorio />
        <Selezione etichetta="Attrezzatura" nome="equipment" opzioni={ATTREZZATURE} vuota="Scegli" defaultValue={e?.equipment ?? ""} obbligatorio />
        <Selezione etichetta="Pattern di movimento" nome="pattern" opzioni={PATTERN} vuota="Nessuno" defaultValue={e?.pattern ?? ""} />
      </div>
      <Selezione
        etichetta="Gruppo muscolare principale (volume 1)"
        nome="principale"
        opzioni={GRUPPI_MUSCOLARI}
        vuota="Scegli"
        defaultValue={principale}
        obbligatorio
        className="max-w-sm"
      />
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-abete">Gruppi secondari (volume 0,5)</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(GRUPPI_MUSCOLARI).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="secondari" value={k} defaultChecked={secondari.has(k as never)} className="accent-[var(--abete)]" />
              {v}
            </label>
          ))}
        </div>
      </fieldset>
    </FormAzione>
  );
}
