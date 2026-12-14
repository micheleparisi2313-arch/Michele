"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export async function esci() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect("/accedi");
}

// Dopo l'accesso dal browser: il coach va al pannello, il cliente alla sua app.
export async function dopoAccesso(da: string | null) {
  const { sessione, destinazionePerRuolo } = await import("@/lib/auth");
  const { percorsoSicuro } = await import("@/lib/redirect-sicuro");
  const s = await sessione();
  if (!s) redirect("/accedi");
  const base = destinazionePerRuolo(s.ruolo);
  const dest = percorsoSicuro(da, base);
  redirect(dest.startsWith(base) ? dest : base);
}
