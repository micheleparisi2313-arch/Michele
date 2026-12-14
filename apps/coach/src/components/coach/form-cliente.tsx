import { Campo, Interruttore, Selezione } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { SESSI } from "@/lib/domain/catalogo";
import type { StatoForm } from "@/lib/form";
import type { Cliente, Tipologia } from "@/lib/tipi";

const LINGUE = { it: "Italiano", en: "English", de: "Deutsch" };

export function FormCliente({
  azione,
  cliente,
  tipologie,
  selezionate = [],
  nuovo,
}: {
  azione: (s: StatoForm, fd: FormData) => Promise<StatoForm>;
  cliente?: Cliente;
  tipologie: Tipologia[];
  selezionate?: string[];
  nuovo?: boolean;
}) {
  const c = cliente;
  return (
    <FormAzione azione={azione} etichetta={nuovo ? "Aggiungi cliente" : "Salva modifiche"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etichetta="Nome" nome="first_name" defaultValue={c?.first_name} obbligatorio autoComplete="off" />
        <Campo etichetta="Cognome" nome="last_name" defaultValue={c?.last_name} obbligatorio autoComplete="off" />
        <Campo etichetta="Email" nome="email" type="email" defaultValue={c?.email} obbligatorio autoComplete="off" />
        <Campo etichetta="Data di nascita" nome="birth_date" type="date" defaultValue={c?.birth_date} obbligatorio />
        <Selezione etichetta="Sesso" nome="sex" opzioni={SESSI} vuota="Scegli" defaultValue={c?.sex ?? ""} obbligatorio />
        <Selezione etichetta="Lingua" nome="language" opzioni={LINGUE} defaultValue={c?.language ?? "it"} obbligatorio />
        <Campo etichetta="Telefono" nome="phone" type="tel" defaultValue={c?.phone ?? ""} />
        <Campo etichetta="Altezza (cm)" nome="height_cm" inputMode="decimal" defaultValue={c?.height_cm ?? ""} />
        <Campo etichetta="Città" nome="city" defaultValue={c?.city ?? ""} />
        <Campo etichetta="Codice fiscale" nome="tax_code" defaultValue={c?.tax_code ?? ""} />
        <Campo etichetta="Indirizzo di residenza" nome="address" defaultValue={c?.address ?? ""} className="sm:col-span-2" />
      </div>
      {tipologie.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-abete">Tipologie</legend>
          <div className="flex flex-wrap gap-3">
            {tipologie.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="tipologie" value={t.id} defaultChecked={selezionate.includes(t.id)} className="accent-[var(--abete)]" />
                <span className="size-2 rounded-full" style={{ background: t.color }} />
                {t.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="space-y-3 rounded-xl bg-morbido p-4">
        <Interruttore etichetta="Chat attiva" nome="chat_enabled" defaultChecked={c?.chat_enabled ?? true} aiuto="Il cliente può scriverti dall'app." />
        <Interruttore
          etichetta="Non eseguire le automazioni di registrazione"
          nome="skip_signup_automations"
          defaultChecked={c?.skip_signup_automations ?? false}
          aiuto="Utile per chi segui già: niente messaggio di benvenuto automatico."
        />
        {nuovo && <Interruttore etichetta="Crea subito il link d'invito" nome="invita" defaultChecked aiuto="Lo trovi nella scheda del cliente, pronto da mandare." />}
      </div>
    </FormAzione>
  );
}
