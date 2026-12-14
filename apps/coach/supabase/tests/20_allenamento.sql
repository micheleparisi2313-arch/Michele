-- Test della fase 2: si esegue dopo 10_rls.sql (riusa coach, cliente collegato ed esercizi).
\set ON_ERROR_STOP on
reset role;
update public.coaches set client_limit = 100;
grant all on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);

-- Michele crea un modello e ne salva la struttura dall'editor
insert into public.programs (id, coach_id, name, level, is_template)
values ('bbbbbbbb-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Ipertrofia A-B', 'advanced', true);

select public.save_program_structure('bbbbbbbb-0000-0000-0000-000000000001', jsonb_build_object('weeks', jsonb_build_array(
  jsonb_build_object('id', 'cccccccc-0000-0000-0000-000000000001', 'position', 1, 'workouts', jsonb_build_array(
    jsonb_build_object('id', 'dddddddd-0000-0000-0000-000000000001', 'day', 1, 'name', 'A1 - Quadricipiti', 'position', 1, 'items', jsonb_build_array(
      jsonb_build_object('id', 'ffffffff-0000-0000-0000-000000000001', 'position', 1, 'sets', 4, 'reps', '6-8', 'rest_seconds', 150, 'rir', '2',
        'exercise_id', (select id from public.exercises where name = 'Squat con bilanciere' and coach_id is null)),
      jsonb_build_object('id', 'ffffffff-0000-0000-0000-000000000002', 'position', 2, 'sets', 3, 'reps', '10-12', 'rest_seconds', 0,
        'group_label', 'D', 'group_kind', 'superset', 'exercise_id', 'eeeeeeee-0000-0000-0000-000000000001')
    ))
  )),
  jsonb_build_object('id', 'cccccccc-0000-0000-0000-000000000002', 'position', 2, 'workouts', '[]'::jsonb)
)));

do $$ begin
  assert (select count(*) from public.program_weeks where program_id = 'bbbbbbbb-0000-0000-0000-000000000001') = 2;
  assert (select count(*) from public.workout_items where program_id = 'bbbbbbbb-0000-0000-0000-000000000001') = 2;
end $$;

-- Un secondo salvataggio senza la settimana 2 e con un esercizio in meno la toglie
select public.save_program_structure('bbbbbbbb-0000-0000-0000-000000000001', jsonb_build_object('weeks', jsonb_build_array(
  jsonb_build_object('id', 'cccccccc-0000-0000-0000-000000000001', 'position', 1, 'workouts', jsonb_build_array(
    jsonb_build_object('id', 'dddddddd-0000-0000-0000-000000000001', 'day', 1, 'name', 'A1 - Quadricipiti e spalle', 'position', 1, 'items', jsonb_build_array(
      jsonb_build_object('id', 'ffffffff-0000-0000-0000-000000000001', 'position', 1, 'sets', 5, 'reps', '6-8', 'rest_seconds', 150, 'rir', '1',
        'exercise_id', (select id from public.exercises where name = 'Squat con bilanciere' and coach_id is null))
    ))
  ))
)));
do $$ begin
  assert (select count(*) from public.program_weeks where program_id = 'bbbbbbbb-0000-0000-0000-000000000001') = 1;
  assert (select sets from public.workout_items where id = 'ffffffff-0000-0000-0000-000000000001') = 5;
  assert (select count(*) from public.workout_items where program_id = 'bbbbbbbb-0000-0000-0000-000000000001') = 1;
  assert (select name from public.workouts where id = 'dddddddd-0000-0000-0000-000000000001') = 'A1 - Quadricipiti e spalle';
end $$;

-- Assegnazione a Giulia: copia con nuovi id
select set_config('test.assegnato', public.assign_program('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '2026-12-15', 'Giulia 1')::text, false);
do $$
declare p uuid := current_setting('test.assegnato')::uuid;
begin
  assert (select client_id from public.programs where id = p) = 'aaaaaaaa-0000-0000-0000-000000000001';
  assert (select status from public.programs where id = p) = 'active';
  assert (select count(*) from public.workout_items where program_id = p) = 1;
  assert (select id from public.workout_items where program_id = p) <> 'ffffffff-0000-0000-0000-000000000001';
end $$;

-- L'altro coach non vede né modifica né assegna
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$ begin
  assert (select count(*) from public.programs) = 0;
  assert (select count(*) from public.workout_items) = 0;
  begin
    perform public.save_program_structure('bbbbbbbb-0000-0000-0000-000000000001', '{"weeks":[]}');
    raise exception 'salvataggio altrui permesso';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.assign_program('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '2026-12-15');
    raise exception 'assegnazione altrui permessa';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Un coach non può infilare id di un altro programma nel proprio
insert into public.programs (id, coach_id, name) values ('bbbbbbbb-0000-0000-0000-000000000099', '22222222-2222-2222-2222-222222222222', 'Suo');
do $$ begin
  begin
    perform public.save_program_structure('bbbbbbbb-0000-0000-0000-000000000099', jsonb_build_object('weeks', jsonb_build_array(
      jsonb_build_object('id', 'cccccccc-0000-0000-0000-000000000001', 'position', 1, 'workouts', '[]'::jsonb))));
    raise exception 'furto di settimana';
  exception
    -- Rifiutato dal controllo della funzione o, a seconda del piano, direttamente dalla RLS.
    when insufficient_privilege then null;
    when raise_exception then
      if sqlerrm = 'furto di settimana' then raise; end if;
  end;
end $$;

-- Giulia vede solo il programma assegnato (non il modello) e registra la seduta
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', false);
do $$
declare
  p uuid := current_setting('test.assegnato')::uuid;
  w uuid;
  it uuid;
  ex uuid;
  s uuid;
begin
  assert (select count(*) from public.programs) = 1, 'il cliente vede solo il suo programma';
  assert (select count(*) from public.workout_items) = 1;
  select id into w from public.workouts where program_id = p;
  select id, exercise_id into it, ex from public.workout_items where program_id = p;
  insert into public.workout_sessions (client_id, program_id, workout_id, workout_name, week_position, day)
  values ('aaaaaaaa-0000-0000-0000-000000000001', p, w, 'A1', 1, 1) returning id into s;
  insert into public.set_logs (session_id, client_id, workout_item_id, exercise_id, set_number, weight_kg, reps)
  values (s, 'aaaaaaaa-0000-0000-0000-000000000001', it, ex, 1, 80, 8), (s, 'aaaaaaaa-0000-0000-0000-000000000001', it, ex, 2, 80, 7);
  update public.workout_sessions set completed_at = now(), perceived_difficulty = 8 where id = s;
  insert into public.pain_reports (client_id, session_id, body_part, intensity) values ('aaaaaaaa-0000-0000-0000-000000000001', s, 'Ginocchio', 3);
  begin
    update public.workout_items set sets = 1;
    assert not found, 'il cliente non cambia la prescrizione';
  end;
  begin
    insert into public.workout_sessions (client_id, workout_name) values ('aaaaaaaa-0000-0000-0000-000000000002', 'x');
    raise exception 'seduta per altro cliente';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Michele vede le serie di Giulia; l'altro coach no
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$ begin
  assert (select count(*) from public.set_logs) = 2;
  assert (select perceived_difficulty from public.workout_sessions) = 8;
  assert (select count(*) from public.pain_reports) = 1;
end $$;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$ begin
  assert (select count(*) from public.set_logs) = 0;
  assert (select count(*) from public.workout_sessions) = 0;
end $$;
reset role;
\echo 'Allenamento: tutti i test passati'
