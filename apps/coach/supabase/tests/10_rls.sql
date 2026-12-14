-- Test della sicurezza dei dati. Si esegue dopo stub, migrazioni e seed: ogni errore ferma lo script.
\set ON_ERROR_STOP on
grant all on all tables in schema public to authenticated;
grant select on all tables in schema public to anon;
grant execute on all functions in schema public to authenticated, anon;

-- Due coach registrati dal sito
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'michele@test.it', '{"full_name":"Michele Parisi"}'),
  ('22222222-2222-2222-2222-222222222222', 'altro@test.it', '{"full_name":"Altro Coach"}');

do $$ begin
  assert (select count(*) from public.coaches) = 2, 'i coach vengono creati alla registrazione';
  assert (select role from public.profiles where id = '11111111-1111-1111-1111-111111111111') = 'coach';
  assert (select count(*) from public.exercises where coach_id is null) >= 100, 'libreria di base caricata';
  assert (select count(*) from public.exercises e where coach_id is null
          and (select count(*) from public.exercise_muscles m where m.exercise_id = e.id and m.volume = 1) <> 1) = 0,
         'ogni esercizio di base ha un solo muscolo principale';
end $$;

-- Michele crea un cliente e un invito
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into public.clients (id, coach_id, first_name, last_name, email, birth_date, sex)
values ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Giulia', 'Rossi', 'giulia@test.it', '1998-05-10', 'F');
insert into public.invites (coach_id, client_id, token) values
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001', 'tok-giulia');
insert into public.client_types (coach_id, name) values ('11111111-1111-1111-1111-111111111111', 'Online');
insert into public.exercises (id, coach_id, name, movement_type, equipment)
values ('eeeeeeee-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Trazioni Easy Power', 'compound', 'machine');
insert into public.exercise_muscles values ('eeeeeeee-0000-0000-0000-000000000001', 'lats', 1);

-- Un coach non può collegare a mano un account a un cliente
do $$ begin
  begin
    update public.clients set user_id = '22222222-2222-2222-2222-222222222222' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
    raise exception 'collegamento manuale permesso';
  exception when raise_exception then
    if sqlerrm = 'collegamento manuale permesso' then raise; end if;
  end;
  begin
    update public.coaches set client_limit = 9999 where id = auth.uid();
    raise exception 'limite modificabile';
  exception when raise_exception then
    if sqlerrm = 'limite modificabile' then raise; end if;
  end;
end $$;

-- L'altro coach non vede nulla di Michele
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$ begin
  assert (select count(*) from public.clients) = 0, 'clienti isolati tra coach';
  assert (select count(*) from public.invites) = 0, 'inviti isolati';
  assert (select count(*) from public.client_types) = 0, 'tipologie isolate';
  assert (select count(*) from public.exercises where coach_id is not null) = 0, 'esercizi personali isolati';
  assert (select count(*) from public.exercises) >= 100, 'la libreria di base è visibile';
  update public.clients set notes = 'x';
  assert not found, 'non può modificare clienti altrui';
  begin
    insert into public.client_actions (coach_id, client_id, title)
    values ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-0000-0000-0000-000000000001', 'furto');
    raise exception 'azione su cliente altrui permessa';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Anteprima pubblica dell'invito e registrazione del cliente
reset role;
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$ begin
  assert (select first_name from public.invite_preview('tok-giulia')) = 'Giulia';
  assert (select count(*) from public.invite_preview('sbagliato')) = 0;
  assert (select count(*) from public.clients) = 0, 'anon non legge i clienti';
end $$;
reset role;
insert into auth.users (id, email, raw_user_meta_data) values
  ('33333333-3333-3333-3333-333333333333', 'giulia@test.it', '{"full_name":"Giulia Rossi","invite_token":"tok-giulia"}');
do $$ begin
  assert (select user_id from public.clients where id = 'aaaaaaaa-0000-0000-0000-000000000001') = '33333333-3333-3333-3333-333333333333';
  assert (select role from public.profiles where id = '33333333-3333-3333-3333-333333333333') = 'client';
  assert (select count(*) from public.coaches where id = '33333333-3333-3333-3333-333333333333') = 0, 'il cliente non diventa coach';
  assert (select accepted_at from public.invites where token = 'tok-giulia') is not null;
end $$;

-- Un invito già usato non vale più
do $$ begin
  begin
    insert into auth.users (id, email, raw_user_meta_data) values
      ('44444444-4444-4444-4444-444444444444', 'x@test.it', '{"invite_token":"tok-giulia"}');
    raise exception 'invito riusato';
  exception when raise_exception then
    if sqlerrm = 'invito riusato' then raise; end if;
  end;
end $$;

-- Il cliente vede sé stesso, il suo coach e gli esercizi personali del coach, non i dati interni
set role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', false);
do $$ begin
  assert (select count(*) from public.clients) = 1, 'il cliente vede solo sé stesso';
  assert (select count(*) from public.coaches) = 1, 'vede il suo coach';
  assert (select count(*) from public.exercises where coach_id is not null) = 1, 'vede gli esercizi del suo coach';
  assert (select count(*) from public.invites) = 0, 'non vede gli inviti';
  assert (select count(*) from public.client_types) = 0, 'non vede le tipologie';
  update public.clients set notes = 'hack';
  assert not found, 'il cliente non modifica la propria scheda';
  begin
    insert into public.exercises (coach_id, name, movement_type, equipment)
    values ('33333333-3333-3333-3333-333333333333', 'x', 'core', 'other');
    raise exception 'cliente crea esercizi';
  exception when insufficient_privilege or foreign_key_violation then null;
  end;
end $$;
reset role;

-- Limite clienti attivi
update public.coaches set client_limit = 1 where id = '11111111-1111-1111-1111-111111111111';
do $$ begin
  begin
    insert into public.clients (coach_id, first_name, last_name, email, birth_date, sex)
    values ('11111111-1111-1111-1111-111111111111', 'Luca', 'Bianchi', 'luca@test.it', '1990-01-01', 'M');
    raise exception 'limite ignorato';
  exception when raise_exception then
    if sqlerrm = 'limite ignorato' then raise; end if;
  end;
end $$;

\echo 'RLS: tutti i test passati'
