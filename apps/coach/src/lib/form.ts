// Utilità per leggere i FormData nelle Server Functions.
export type StatoForm = { errore?: string; ok?: string; campi?: Record<string, string> } | undefined;

export const testo = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const opzionale = (fd: FormData, k: string) => testo(fd, k) || null;
export const numero = (fd: FormData, k: string) => {
  const v = testo(fd, k).replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
export const spunta = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";

// Messaggi leggibili per gli errori più comuni del database
export function messaggioErrore(e: { message?: string; code?: string } | null | undefined): string {
  if (!e) return "Qualcosa è andato storto. Riprova.";
  if (e.code === "23505") return "Esiste già un elemento con questo nome o questa email.";
  if (e.code === "42501") return "Non hai i permessi per questa operazione.";
  if (e.message?.includes("Limite clienti")) return e.message;
  return e.message || "Qualcosa è andato storto. Riprova.";
}
