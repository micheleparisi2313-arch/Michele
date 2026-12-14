import { Campo, Etichetta, Selezione } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { STATI_AZIONE } from "@/lib/domain/catalogo";
import { giorniAllaScadenza } from "@/lib/domain/clienti";
import { cambiaStatoAzione, creaAzione, eliminaAzione } from "@/lib/azioni/clienti";
import type { Azione, TipoAzione } from "@/lib/tipi";

const data = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });

export function Scadenza({ due, stato }: { due: string | null; stato: string }) {
  if (!due) return <span className="text-roccia">–</span>;
  const g = giorniAllaScadenza(due);
  const scaduta = stato !== "done" && g !== null && g < 0;
  return (
    <span className={scaduta ? "text-errore" : "text-roccia"}>
      {data(due)}
      {scaduta && <span className="block text-xs">scaduta da {-g!} giorni</span>}
    </span>
  );
}

export function StatoAzioneForm({ azione }: { azione: Azione }) {
  return (
    <form action={cambiaStatoAzione} className="flex items-center gap-1">
      <input type="hidden" name="id" value={azione.id} />
      <select name="status" defaultValue={azione.status} className="h-8 rounded-md border border-dolomia bg-carta px-2 text-xs" aria-label="Stato">
        {Object.entries(STATI_AZIONE).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <button className="h-8 rounded-md px-2 text-xs text-abete underline">Aggiorna</button>
    </form>
  );
}

export function ElencoAzioni({ azioni, tipi }: { azioni: Azione[]; tipi: TipoAzione[] }) {
  const tipo = (id: string | null) => tipi.find((t) => t.id === id);
  if (!azioni.length) return <p className="text-sm text-roccia">Nessuna azione.</p>;
  return (
    <ul className="divide-y divide-dolomia/60">
      {azioni.map((a) => {
        const t = tipo(a.action_type_id);
        return (
          <li key={a.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-40 flex-1">
              <p className={a.status === "done" ? "text-roccia line-through" : "font-medium text-abete"}>{a.title}</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {t && <Etichetta colore={t.color}>{t.name}</Etichetta>}
                {a.amount != null && <span className="font-mono text-xs">{a.amount.toLocaleString("it-IT", { style: "currency", currency: "EUR" })}</span>}
              </div>
            </div>
            <Scadenza due={a.due_date} stato={a.status} />
            <StatoAzioneForm azione={a} />
            <form action={eliminaAzione}>
              <input type="hidden" name="id" value={a.id} />
              <button className="text-xs text-roccia underline hover:text-errore">Elimina</button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

export function NuovaAzione({ clientId, tipi }: { clientId: string; tipi: TipoAzione[] }) {
  return (
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-medium text-abete">+ Nuova azione</summary>
      <FormAzione azione={creaAzione.bind(null, clientId)} etichetta="Aggiungi" className="mt-3 grid gap-3 sm:grid-cols-2">
        <Campo etichetta="Cosa fare" nome="title" obbligatorio placeholder="Es. Fai pagare il rinnovo" className="sm:col-span-2" />
        <Selezione etichetta="Tipo" nome="action_type_id" opzioni={tipi.map((t) => [t.id, t.name] as [string, string])} vuota="Nessuno" />
        <Selezione etichetta="Stato" nome="status" opzioni={STATI_AZIONE} defaultValue="todo" />
        <Campo etichetta="Entro il" nome="due_date" type="date" />
        <Campo etichetta="Importo (€)" nome="amount" inputMode="decimal" />
      </FormAzione>
    </details>
  );
}
