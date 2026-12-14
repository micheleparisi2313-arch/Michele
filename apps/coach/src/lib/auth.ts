import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import type { Cliente, Coach } from "./tipi";

// Data Access Layer: un solo punto che legge la sessione e il ruolo.
// Ogni Server Function lo richiama: non si fida mai di ciò che arriva dal browser.

export const sessione = cache(async () => {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub as string | undefined;
  if (!userId) return null;
  const { data: profilo } = await supabase.from("profiles").select("id, role, full_name").eq("id", userId).single();
  return profilo ? { supabase, userId, ruolo: profilo.role as "coach" | "client", nome: profilo.full_name as string } : null;
});

export async function richiediCoach() {
  const s = await sessione();
  if (!s) redirect("/accedi");
  if (s.ruolo !== "coach") redirect("/cliente");
  const { data: coach } = await s.supabase.from("coaches").select("*").eq("id", s.userId).single<Coach>();
  if (!coach) redirect("/accedi");
  return { ...s, coach };
}

export async function richiediCliente() {
  const s = await sessione();
  if (!s) redirect("/accedi");
  if (s.ruolo !== "client") redirect("/coach");
  const { data: cliente } = await s.supabase.from("clients").select("*").eq("user_id", s.userId).single<Cliente>();
  if (!cliente) redirect("/accedi?errore=account");
  const { data: coach } = await s.supabase
    .from("coaches")
    .select("display_name, business_name")
    .eq("id", cliente.coach_id)
    .single<Pick<Coach, "display_name" | "business_name">>();
  return { ...s, cliente, coach };
}

export function destinazionePerRuolo(ruolo: "coach" | "client" | undefined) {
  return ruolo === "client" ? "/cliente" : "/coach";
}
