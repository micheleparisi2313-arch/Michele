"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediCoach } from "@/lib/auth";
import { messaggioErrore, spunta, testo, type StatoForm } from "@/lib/form";
import { primoErrore } from "@/lib/domain/validazione";
import { schemaInfoProgramma, schemaPassi, schemaStruttura } from "@/lib/domain/validazione-programmi";
import { caricaStruttura, conNuoviId } from "@/lib/programmi-server";
import type { StrutturaProgramma, WorkoutProgramma } from "@/lib/domain/programmi";

function info(fd: FormData) {
  return schemaInfoProgramma.safeParse({
    name: fd.get("name"),
    level: fd.get("level"),
    kind: fd.get("kind"),
    description: fd.get("description") ?? "",
    folder: fd.get("folder"),
    is_template: spunta(fd, "is_template"),
  });
}

export async function creaProgramma(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const p = info(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { data, error } = await supabase.from("programs").insert({ ...p.data, coach_id: coach.id }).select("id").single();
  if (error) return { errore: messaggioErrore(error) };
  const modello = testo(fd, "modello");
  if (modello) {
    const struttura = conNuoviId(await caricaStruttura(supabase, modello));
    const r = await supabase.rpc("save_program_structure", { target: data.id, payload: struttura });
    if (r.error) return { errore: messaggioErrore(r.error) };
  }
  revalidatePath("/coach/programmi");
  redirect(`/coach/programmi/${data.id}`);
}

export async function aggiornaInfoProgramma(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const p = info(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { error } = await supabase.from("programs").update(p.data).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/programmi/${id}`);
  return { ok: "Informazioni salvate." };
}

export async function salvaStruttura(id: string, struttura: StrutturaProgramma): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const p = schemaStruttura.safeParse(struttura);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { error } = await supabase.rpc("save_program_structure", { target: id, payload: p.data });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/programmi/${id}`);
  return { ok: "Salvato con successo." };
}

export async function duplicaProgramma(fd: FormData) {
  const { supabase, coach } = await richiediCoach();
  const id = testo(fd, "id");
  const { data: src } = await supabase.from("programs").select("*").eq("id", id).single();
  if (!src) return;
  const { data: nuovo } = await supabase
    .from("programs")
    .insert({ coach_id: coach.id, name: `${src.name} (copia)`, level: src.level, kind: src.kind, description: src.description, folder: src.folder, is_template: src.is_template })
    .select("id")
    .single();
  if (!nuovo) return;
  await supabase.rpc("save_program_structure", { target: nuovo.id, payload: conNuoviId(await caricaStruttura(supabase, id)) });
  revalidatePath("/coach/programmi");
  redirect(`/coach/programmi/${nuovo.id}`);
}

export async function eliminaProgramma(fd: FormData) {
  const { supabase } = await richiediCoach();
  const id = testo(fd, "id");
  const { data } = await supabase.from("programs").select("client_id").eq("id", id).single();
  await supabase.from("programs").delete().eq("id", id);
  revalidatePath("/coach/programmi");
  redirect(data?.client_id ? `/coach/clienti/${data.client_id}?scheda=allenamento` : "/coach/programmi");
}

export async function assegnaProgramma(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const program = testo(fd, "program_id");
  const client = testo(fd, "client_id");
  const start = testo(fd, "start_date");
  if (!program || !client) return { errore: "Scegli programma e cliente." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return { errore: "Scegli la data di inizio." };
  // Un solo programma attivo per cliente: il precedente si chiude.
  if (spunta(fd, "chiudi_precedente"))
    await supabase.from("programs").update({ status: "completed" }).eq("client_id", client).eq("status", "active");
  const { data, error } = await supabase.rpc("assign_program", {
    source: program,
    target_client: client,
    start,
    new_name: testo(fd, "name") || null,
  });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/clienti/${client}`);
  revalidatePath("/coach/programmi");
  redirect(`/coach/programmi/${data}?assegnato=1`);
}

export async function cambiaStatoProgramma(fd: FormData) {
  const { supabase } = await richiediCoach();
  const status = testo(fd, "status");
  if (!["active", "completed", "archived"].includes(status)) return;
  await supabase.from("programs").update({ status }).eq("id", testo(fd, "id"));
  revalidatePath("/coach", "layout");
}

// --- Progressioni -----------------------------------------------------------------------

export async function salvaProgressione(id: string | null, dati: { name: string; level: string; folder: string | null; weeks: unknown }): Promise<StatoForm & { id?: string }> {
  const { supabase, coach } = await richiediCoach();
  const passi = schemaPassi.safeParse(dati.weeks);
  if (!passi.success) return { errore: primoErrore(passi.error) };
  if (!dati.name.trim()) return { errore: "Dai un nome alla progressione." };
  const riga = { name: dati.name.trim(), level: dati.level, folder: dati.folder, weeks: passi.data };
  const r = id
    ? await supabase.from("progressions").update(riga).eq("id", id).select("id").single()
    : await supabase.from("progressions").insert({ ...riga, coach_id: coach.id }).select("id").single();
  if (r.error) return { errore: messaggioErrore(r.error) };
  revalidatePath("/coach/progressioni");
  return { ok: "Progressione salvata.", id: r.data.id };
}

export async function eliminaProgressione(fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from("progressions").delete().eq("id", testo(fd, "id"));
  revalidatePath("/coach/progressioni");
  redirect("/coach/progressioni");
}

// --- Workout e blocchi salvati ---------------------------------------------------------

export async function salvaWorkoutModello(nome: string, tipo: "workout" | "block", workout: WorkoutProgramma): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  if (!nome.trim()) return { errore: "Dai un nome." };
  const items = workout.items.map((i) => Object.fromEntries(Object.entries(i).filter(([k]) => k !== "id")));
  const { error } = await supabase.from("workout_templates").insert({ coach_id: coach.id, name: nome.trim(), kind: tipo, items });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath("/coach/workout");
  return { ok: "Salvato tra i workout e blocchi." };
}

export async function eliminaWorkoutModello(fd: FormData) {
  const { supabase } = await richiediCoach();
  await supabase.from("workout_templates").delete().eq("id", testo(fd, "id"));
  revalidatePath("/coach/workout");
}
