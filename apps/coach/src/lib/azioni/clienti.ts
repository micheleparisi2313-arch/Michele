"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediCoach } from "@/lib/auth";
import { schemaAzione, schemaCliente, primoErrore } from "@/lib/domain/validazione";
import { messaggioErrore, spunta, testo, type StatoForm } from "@/lib/form";
import { SEZIONI_CLINICHE, chiavi } from "@/lib/domain/catalogo";
import { urlBase } from "@/lib/url";

function datiCliente(fd: FormData) {
  return schemaCliente.safeParse({
    first_name: fd.get("first_name"),
    last_name: fd.get("last_name"),
    email: fd.get("email"),
    birth_date: fd.get("birth_date"),
    sex: fd.get("sex"),
    language: fd.get("language") || "it",
    phone: fd.get("phone"),
    city: fd.get("city"),
    address: fd.get("address"),
    tax_code: fd.get("tax_code"),
    height_cm: fd.get("height_cm"),
    chat_enabled: spunta(fd, "chat_enabled"),
    skip_signup_automations: spunta(fd, "skip_signup_automations"),
  });
}

export async function creaCliente(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const p = datiCliente(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { data, error } = await supabase
    .from("clients")
    .insert({ ...p.data, coach_id: coach.id })
    .select("id")
    .single();
  if (error) return { errore: messaggioErrore(error) };
  const tipologie = fd.getAll("tipologie").map(String).filter(Boolean);
  if (tipologie.length) await supabase.from("client_type_links").insert(tipologie.map((type_id) => ({ client_id: data.id, type_id })));
  if (spunta(fd, "invita")) await supabase.from("invites").insert({ coach_id: coach.id, client_id: data.id });
  revalidatePath("/coach/clienti");
  redirect(`/coach/clienti/${data.id}`);
}

export async function aggiornaCliente(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const p = datiCliente(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { error } = await supabase.from("clients").update(p.data).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  const tipologie = fd.getAll("tipologie").map(String).filter(Boolean);
  await supabase.from("client_type_links").delete().eq("client_id", id);
  if (tipologie.length) await supabase.from("client_type_links").insert(tipologie.map((type_id) => ({ client_id: id, type_id })));
  revalidatePath(`/coach/clienti/${id}`);
  redirect(`/coach/clienti/${id}`);
}

export async function impostaAttivo(id: string, attivo: boolean): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const { error } = await supabase.from("clients").update({ active: attivo }).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${id}`);
  revalidatePath("/coach/clienti");
  return { ok: attivo ? "Cliente riattivato." : "Cliente disattivato." };
}

// Crea (o rinnova) il link d'invito del cliente e lo restituisce da copiare.
export async function creaInvito(clientId: string): Promise<{ link?: string; errore?: string }> {
  const { supabase, coach } = await richiediCoach();
  await supabase.from("invites").delete().eq("client_id", clientId).is("accepted_at", null);
  const { data, error } = await supabase
    .from("invites")
    .insert({ coach_id: coach.id, client_id: clientId })
    .select("token")
    .single();
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${clientId}`);
  return { link: `${await urlBase()}/invito/${data.token}` };
}

export async function salvaClinici(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const clinical = Object.fromEntries(chiavi(SEZIONI_CLINICHE).map((k) => [k, testo(fd, k)]));
  const { error } = await supabase.from("clients").update({ clinical }).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${id}`);
  return { ok: "Dati clinici salvati." };
}

export async function salvaNote(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const { error } = await supabase.from("clients").update({ notes: testo(fd, "notes") }).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${id}`);
  return { ok: "Note salvate." };
}

// --- Azioni da fare sul cliente ---------------------------------------------------------

export async function creaAzione(clientId: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const p = schemaAzione.safeParse(Object.fromEntries(fd));
  if (!p.success) return { errore: primoErrore(p.error) };
  const { error } = await supabase.from("client_actions").insert({ ...p.data, coach_id: coach.id, client_id: clientId });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${clientId}`);
  revalidatePath("/coach");
  return { ok: "Azione aggiunta." };
}

export async function cambiaStatoAzione(fd: FormData) {
  const { supabase } = await richiediCoach();
  const id = testo(fd, "id");
  const status = testo(fd, "status");
  if (!["todo", "in_progress", "waiting", "done"].includes(status)) return;
  await supabase.from("client_actions").update({ status }).eq("id", id);
  revalidatePath("/coach", "layout");
}

export async function eliminaAzione(fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from("client_actions").delete().eq("id", testo(fd, "id"));
  revalidatePath("/coach", "layout");
}

// --- Eventi della vita del cliente -----------------------------------------------------

export async function creaEvento(clientId: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const title = testo(fd, "title");
  const event_date = testo(fd, "event_date");
  if (!title || !event_date) return { errore: "Servono titolo e data." };
  const { error } = await supabase.from("client_events").insert({ client_id: clientId, title, event_date, note: testo(fd, "note") });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${clientId}`);
  return { ok: "Evento aggiunto." };
}

export async function eliminaEvento(fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from("client_events").delete().eq("id", testo(fd, "id"));
  revalidatePath(`/coach/clienti/${testo(fd, "client_id")}`);
}

// --- File e documenti -----------------------------------------------------------------

// Il file viene caricato dal browser direttamente nello storage (fino a 50 MB, oltre il limite
// delle Server Functions); qui si registra solo, dopo aver controllato che il percorso sia del coach.
export async function registraFile(clientId: string, nome: string, path: string): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  if (!path.startsWith(`${coach.id}/${clientId}/`)) return { errore: "Percorso non valido." };
  const { error } = await supabase.from("client_files").insert({ client_id: clientId, name: nome.slice(0, 200), storage_path: path });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${clientId}`);
  return { ok: "File caricato." };
}

export async function eliminaFile(fd: FormData) {
  const { supabase } = await richiediCoach();
  const id = testo(fd, "id");
  const { data } = await supabase.from("client_files").select("storage_path, client_id").eq("id", id).single();
  if (!data) return;
  await supabase.storage.from("client-files").remove([data.storage_path]);
  await supabase.from("client_files").delete().eq("id", id);
  revalidatePath(`/coach/clienti/${data.client_id}`);
}
