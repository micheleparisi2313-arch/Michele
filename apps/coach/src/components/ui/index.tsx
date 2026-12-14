import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type Variante = "primario" | "secondario" | "fantasma" | "pericolo";
const VARIANTI: Record<Variante, string> = {
  primario: "bg-abete text-su-primario hover:opacity-90",
  secondario: "bg-carta text-abete border border-dolomia hover:bg-morbido",
  fantasma: "text-abete hover:bg-morbido",
  pericolo: "bg-carta text-errore border border-dolomia hover:bg-morbido",
};
const BASE_BOTTONE =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 h-10 text-sm font-medium transition disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

export function Bottone({ variante = "primario", className, ...p }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={cx(BASE_BOTTONE, VARIANTI[variante], className)} {...p} />;
}

export function BottoneLink({
  variante = "primario",
  className,
  ...p
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={cx(BASE_BOTTONE, VARIANTI[variante], className)} {...p} />;
}

export function Scheda({ className, titolo, azioni, children }: { className?: string; titolo?: ReactNode; azioni?: ReactNode; children: ReactNode }) {
  return (
    <section className={cx("rounded-2xl border border-dolomia bg-carta p-5", className)}>
      {(titolo || azioni) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {titolo && <h2 className="font-display text-lg font-medium text-abete">{titolo}</h2>}
          {azioni}
        </header>
      )}
      {children}
    </section>
  );
}

export function Intestazione({ sopra, titolo, sotto, azioni }: { sopra?: string; titolo: ReactNode; sotto?: ReactNode; azioni?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {sopra && <p className="eyebrow mb-2">{sopra}</p>}
        <h1 className="font-display text-3xl font-bold tracking-tight text-abete">{titolo}</h1>
        {sotto && <p className="mt-1 text-roccia">{sotto}</p>}
      </div>
      {azioni && <div className="flex flex-wrap gap-2">{azioni}</div>}
    </header>
  );
}

export function Etichetta({ colore, children }: { colore?: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-dolomia bg-morbido px-2.5 py-0.5 text-xs font-medium text-abete"
      style={colore ? { borderColor: colore } : undefined}
    >
      {colore && <span className="size-2 rounded-full" style={{ background: colore }} />}
      {children}
    </span>
  );
}

export function Vuoto({ titolo, children, azione }: { titolo: string; children?: ReactNode; azione?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-dolomia px-6 py-10 text-center">
      <p className="font-display text-lg text-abete">{titolo}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-roccia">{children}</p>}
      {azione && <div className="mt-4">{azione}</div>}
    </div>
  );
}

export function Caricamento({ righe = 3 }: { righe?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Caricamento">
      {Array.from({ length: righe }, (_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl bg-morbido" />
      ))}
    </div>
  );
}

export function Campo({
  etichetta,
  nome,
  aiuto,
  obbligatorio,
  className,
  ...p
}: ComponentProps<"input"> & { etichetta: string; nome: string; aiuto?: string; obbligatorio?: boolean }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1 block text-sm font-medium text-abete">
        {etichetta}
        {obbligatorio && <span className="text-larice"> *</span>}
      </span>
      <input name={nome} required={obbligatorio} className={INPUT} {...p} />
      {aiuto && <span className="mt-1 block text-xs text-roccia">{aiuto}</span>}
    </label>
  );
}

export function AreaTesto({ etichetta, nome, className, ...p }: ComponentProps<"textarea"> & { etichetta: string; nome: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1 block text-sm font-medium text-abete">{etichetta}</span>
      <textarea name={nome} rows={4} className={cx(INPUT, "h-auto py-2")} {...p} />
    </label>
  );
}

export function Selezione({
  etichetta,
  nome,
  opzioni,
  vuota,
  obbligatorio,
  className,
  ...p
}: ComponentProps<"select"> & {
  etichetta?: string;
  nome: string;
  opzioni: Record<string, string> | [string, string][];
  vuota?: string;
  obbligatorio?: boolean;
}) {
  const voci = Array.isArray(opzioni) ? opzioni : Object.entries(opzioni);
  const sel = (
    <select name={nome} required={obbligatorio} className={cx(INPUT, !etichetta && className)} {...p}>
      {vuota !== undefined && <option value="">{vuota}</option>}
      {voci.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
  if (!etichetta) return sel;
  return (
    <label className={cx("block", className)}>
      <span className="mb-1 block text-sm font-medium text-abete">
        {etichetta}
        {obbligatorio && <span className="text-larice"> *</span>}
      </span>
      {sel}
    </label>
  );
}

export function Interruttore({ etichetta, nome, aiuto, ...p }: ComponentProps<"input"> & { etichetta: string; nome: string; aiuto?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={nome} className="mt-1 size-4 accent-[var(--abete)]" {...p} />
      <span>
        <span className="block text-sm font-medium text-abete">{etichetta}</span>
        {aiuto && <span className="block text-xs text-roccia">{aiuto}</span>}
      </span>
    </label>
  );
}

export const INPUT =
  "w-full h-10 rounded-lg border border-dolomia bg-carta px-3 text-[15px] text-testo placeholder:text-roccia/70 focus:border-abete focus:outline-none";

export function Avviso({ tipo = "errore", children }: { tipo?: "errore" | "ok"; children: ReactNode }) {
  if (!children) return null;
  return (
    <p
      role={tipo === "errore" ? "alert" : "status"}
      className={cx("rounded-lg px-3 py-2 text-sm", tipo === "errore" ? "bg-errore/10 text-errore" : "bg-ok/10 text-ok")}
    >
      {children}
    </p>
  );
}

export { cx };
