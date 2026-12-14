// Accetta solo percorsi interni ("/coach/..."), mai indirizzi esterni.
export function percorsoSicuro(da: string | null | undefined, fallback: string): string {
  if (!da || !da.startsWith("/") || da.startsWith("//") || da.startsWith("/\\")) return fallback;
  return da;
}
