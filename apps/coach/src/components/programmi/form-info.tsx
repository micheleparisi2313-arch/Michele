import { AreaTesto, Campo, Interruttore, Selezione } from "@/components/ui";
import { LIVELLI, TIPOLOGIE_PROGRAMMA } from "@/lib/domain/programmi";

export type InfoProgramma = {
  name: string;
  level: string;
  kind: string;
  description: string;
  folder: string | null;
  is_template: boolean;
};

// Campi comuni a "Nuovo programma" e "Modifica informazioni".
export function CampiInfoProgramma({ valori, cartelle, libreria = true }: { valori?: Partial<InfoProgramma>; cartelle: string[]; libreria?: boolean }) {
  return (
    <>
      <Campo etichetta="Nome" nome="name" obbligatorio defaultValue={valori?.name} placeholder="Es. Ipertrofia A-B-C - Nome Cognome" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Selezione etichetta="Livello" nome="level" obbligatorio opzioni={LIVELLI} defaultValue={valori?.level ?? "intermediate"} />
        <Selezione etichetta="Tipologia" nome="kind" obbligatorio opzioni={TIPOLOGIE_PROGRAMMA} defaultValue={valori?.kind ?? "bodybuilding"} />
      </div>
      {libreria && (
        <>
          <Campo etichetta="Cartella" nome="folder" defaultValue={valori?.folder ?? ""} list="cartelle-programmi" aiuto="Facoltativa: raggruppa i programmi simili." />
          <datalist id="cartelle-programmi">
            {cartelle.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <Interruttore etichetta="Crea come modello" nome="is_template" defaultChecked={valori?.is_template} aiuto="I modelli sono la base da cui partire per i nuovi programmi." />
        </>
      )}
      <AreaTesto etichetta="Descrizione per il cliente" nome="description" defaultValue={valori?.description} rows={5} placeholder="Ciao Nome, ho costruito questa programmazione…" />
    </>
  );
}
