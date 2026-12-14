"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediCoach } from "@/lib/auth";
import { muscoliDaForm, primoErrore, schemaEsercizio } from "@/lib/domain/validazione";
import { youtubeId } from "@/lib/domain/youtube";
import { messaggioErrore, testo, type StatoForm } from "@/lib/form";

function leggi(fd: FormData) {
  return schemaEsercizio.safeParse({
    name: fd.get("name"),
    description: fd.get("description") ?? "",
    movement_type: fd.get("movement_type"),
    equipment: fd.get("equipment"),
    pattern: fd.get("pattern"),
    muscoli: muscoliDaForm(fd),
  });
}

export async function creaEsercizio(_: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  const p = leggi(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { muscoli, ...dati } = p.data;
  const { data, error } = await supabase.from("exercises").insert({ ...dati, coach_id: coach.id }).select("id").single();
  if (error) return { errore: messaggioErrore(error) };
  const m = await supabase.from("exercise_muscles").insert(muscoli.map((x) => ({ ...x, exercise_id: data.id })));
  if (m.error) return { errore: messaggioErrore(m.error) };
  revalidatePath("/coach/esercizi");
  redirect(`/coach/esercizi/${data.id}?creato=1`);
}

export async function aggiornaEsercizio(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const p = leggi(fd);
  if (!p.success) return { errore: primoErrore(p.error) };
  const { muscoli, ...dati } = p.data;
  const { error } = await supabase.from("exercises").update(dati).eq("id", id);
  if (error) return { errore: messaggioErrore(error) };
  await supabase.from("exercise_muscles").delete().eq("exercise_id", id);
  const m = await supabase.from("exercise_muscles").insert(muscoli.map((x) => ({ ...x, exercise_id: id })));
  if (m.error) return { errore: messaggioErrore(m.error) };
  revalidatePath("/coach/esercizi");
  revalidatePath(`/coach/esercizi/${id}`);
  return { ok: "Esercizio salvato." };
}

// Copia un esercizio di base tra quelli personali, per modificarlo e aggiungere i propri video.
export async function duplicaEsercizio(fd: FormData) {
  const { supabase, coach } = await richiediCoach();
  const id = testo(fd, "id");
  const { data: e } = await supabase.from("exercises").select("*, exercise_muscles(muscle_group, volume)").eq("id", id).single();
  if (!e) return;
  let nome = e.name as string;
  const { data: esiste } = await supabase.from("exercises").select("id").eq("coach_id", coach.id).ilike("name", nome).maybeSingle();
  if (esiste) nome = `${nome} (mia versione)`;
  const { data: nuovo, error } = await supabase
    .from("exercises")
    .insert({ coach_id: coach.id, name: nome, description: e.description, movement_type: e.movement_type, equipment: e.equipment, pattern: e.pattern })
    .select("id")
    .single();
  if (error || !nuovo) return;
  await supabase
    .from("exercise_muscles")
    .insert((e.exercise_muscles as { muscle_group: string; volume: number }[]).map((m) => ({ ...m, exercise_id: nuovo.id })));
  revalidatePath("/coach/esercizi");
  redirect(`/coach/esercizi/${nuovo.id}`);
}

export async function eliminaEsercizio(fd: FormData) {
  const { supabase } = await richiediCoach();
  const id = testo(fd, "id");
  const { data: file } = await supabase.from("exercise_assets").select("storage_path").eq("exercise_id", id).eq("kind", "file");
  const percorsi = (file ?? []).map((f) => f.storage_path as string).filter(Boolean);
  if (percorsi.length) await supabase.storage.from("exercise-media").remove(percorsi);
  await supabase.from("exercises").delete().eq("id", id);
  revalidatePath("/coach/esercizi");
  redirect("/coach/esercizi");
}

export async function aggiungiLink(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const title = testo(fd, "title");
  const url = testo(fd, "url");
  if (!title) return { errore: "Dai un titolo al video." };
  if (!youtubeId(url)) return { errore: "Incolla un link di YouTube valido." };
  const { error } = await supabase.from("exercise_assets").insert({ exercise_id: id, kind: "link", title, url });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/esercizi/${id}`);
  return { ok: "Video collegato." };
}

export async function registraVideo(id: string, nome: string, path: string): Promise<StatoForm> {
  const { supabase, coach } = await richiediCoach();
  if (!path.startsWith(`${coach.id}/esercizi/${id}/`)) return { errore: "Percorso non valido." };
  const { error } = await supabase.from("exercise_assets").insert({ exercise_id: id, kind: "file", title: nome.slice(0, 120), storage_path: path });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/esercizi/${id}`);
  return { ok: "File caricato." };
}

export async function eliminaAllegato(fd: FormData) {
  const { supabase } = await richiediCoach();
  const { data } = await supabase.from("exercise_assets").select("exercise_id, storage_path").eq("id", testo(fd, "id")).single();
  if (!data) return;
  if (data.storage_path) await supabase.storage.from("exercise-media").remove([data.storage_path]);
  await supabase.from("exercise_assets").delete().eq("id", testo(fd, "id"));
  revalidatePath(`/coach/esercizi/${data.exercise_id}`);
}

export async function aggiungiAlternativa(id: string, _: StatoForm, fd: FormData): Promise<StatoForm> {
  const { supabase } = await richiediCoach();
  const alternative_id = testo(fd, "alternative_id");
  if (!alternative_id || alternative_id === id) return { errore: "Scegli un esercizio dall'elenco." };
  const { error } = await supabase.from("exercise_alternatives").insert({ exercise_id: id, alternative_id });
  if (error) return { errore: messaggioErrore(error) };
  revalidatePath(`/coach/esercizi/${id}`);
  return { ok: "Alternativa aggiunta." };
}

export async function togliAlternativa(fd: FormData) {
  const { supabase } = await richiediCoach();
  const id = testo(fd, "exercise_id");
  await supabase.from("exercise_alternatives").delete().eq("exercise_id", id).eq("alternative_id", testo(fd, "alternative_id"));
  revalidatePath(`/coach/esercizi/${id}`);
}
