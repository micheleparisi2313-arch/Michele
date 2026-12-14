// Calcoli sull'anagrafica del cliente.
export function eta(nascita: string | Date, oggi: Date = new Date()): number {
  const d = typeof nascita === "string" ? new Date(`${nascita}T00:00:00`) : nascita;
  let anni = oggi.getFullYear() - d.getFullYear();
  const m = oggi.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && oggi.getDate() < d.getDate())) anni--;
  return anni;
}

export function bmi(pesoKg: number | null | undefined, altezzaCm: number | null | undefined): number | null {
  if (!pesoKg || !altezzaCm) return null;
  const h = altezzaCm / 100;
  return Math.round((pesoKg / (h * h)) * 10) / 10;
}

export function nomeCompleto(c: { first_name: string; last_name: string }) {
  return `${c.first_name} ${c.last_name}`.trim();
}

export function iniziali(c: { first_name: string; last_name: string }) {
  return `${c.first_name[0] ?? ""}${c.last_name[0] ?? ""}`.toUpperCase();
}

export function giorniAllaScadenza(data: string | null, oggi: Date = new Date()): number | null {
  if (!data) return null;
  const d = new Date(`${data}T00:00:00`);
  const o = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  return Math.round((d.getTime() - o.getTime()) / 86_400_000);
}

export function giorniFa(n: number, oggi: Date = new Date()) {
  return new Date(oggi.getTime() - n * 86_400_000).toISOString();
}

// Data di oggi (fuso locale del server) in formato AAAA-MM-GG.
export function oggiISO(oggi: Date = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${oggi.getFullYear()}-${p(oggi.getMonth() + 1)}-${p(oggi.getDate())}`;
}

export function dataBreve(d: string | null | undefined) {
  if (!d) return "";
  return new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });
}
