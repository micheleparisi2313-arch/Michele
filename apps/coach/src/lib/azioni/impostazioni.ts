"use server";
import { revalidatePath } from "next/cache";
import { richiediCoach } from "@/lib/auth";
import { messaggioErrore, spunta, testo, type StatoForm } from "@/lib/form";

const COLORE = /^#[0-9a-fA-F]{6}$/;

export async function salvaGenerali(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const display_name = testo(fd, "display_name");
  if (!display_name) return { errore: "Il nome è obbligatorio." };
  const { error } = await supabase
    .from("coaches")
    .update({ display_name, business_name: testo(fd, "business_name") || "MP Coaching" })
    .eq("id", coach.id);
  if (error) return { errore: messaggioErrore(error) };
  await supabase.from("profiles").update({ full_name: display_name }).eq("id", coach.id);
  revalidatePath("/coach", "layout");
  return { ok: "Salvato." };
}

export async function salvaPreferenzeEsercizi(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const { error } = await supabase.from("coaches").update({ hide_base_exercises: spunta(fd, "hide_base_exercises") }).eq("id", coach.id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath("/coach", "layout");
  return { ok: "Salvato." };
}

type Tabella = "client_types" | "action_types";

async function crea(tabella: Tabella, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const name = testo(fd, "name");
  const color = testo(fd, "color");
  if (!name) return { errore: "Scrivi un nome." };
  const { error } = await supabase.from(tabella).insert({ coach_id: coach.id, name, ...(COLORE.test(color) ? { color } : {}) });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath("/coach", "layout");
  return { ok: "Aggiunta." };
}

async function elimina(tabella: Tabella, fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from(tabella).delete().eq("id", testo(fd, "id"));
  revalidatePath("/coach", "layout");
}

export async function creaTipologia(_: StatoForm, fd: FormData) {
  return crea("client_types", fd);
}
export async function eliminaTipologia(fd: FormData) {
  return elimina("client_types", fd);
}
export async function creaTipoAzione(_: StatoForm, fd: FormData) {
  return crea("action_types", fd);
}
export async function eliminaTipoAzione(fd: FormData) {
  return elimina("action_types", fd);
}
