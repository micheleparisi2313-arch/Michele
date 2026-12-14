-- Archiviazione file: video ed immagini degli esercizi, documenti dei clienti.
-- Percorso dei file: <coach_id>/<...>. Bucket privati, lettura con URL firmati.

insert into storage.buckets (id, name, public, file_size_limit)
values
  ('exercise-media', 'exercise-media', false, 52428800),
  ('client-files', 'client-files', false, 52428800)
on conflict (id) do nothing;

create policy "exercise media: il coach gestisce i suoi file"
  on storage.objects for all
  using (bucket_id = 'exercise-media' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'exercise-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "exercise media: i clienti leggono i file del loro coach"
  on storage.objects for select
  using (bucket_id = 'exercise-media' and (storage.foldername(name))[1] = public.my_coach_id()::text);

create policy "client files: solo il coach"
  on storage.objects for all
  using (bucket_id = 'client-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'client-files' and (storage.foldername(name))[1] = auth.uid()::text);
