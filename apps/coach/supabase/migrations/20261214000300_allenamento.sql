-- MP Coaching · Fase 2: allenamento
-- Programmi (modelli del coach e copie assegnate ai clienti), settimane, workout, esercizi prescritti,
-- progressioni, workout e blocchi salvati, sedute del cliente con le serie registrate, dolori, esecuzioni video.

-- ---------------------------------------------------------------------------
-- Programmi
-- client_id null = programma di libreria del coach; valorizzato = copia assegnata a quel cliente.
-- ---------------------------------------------------------------------------
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  source_program_id uuid references public.programs (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  is_template boolean not null default false,
  level text not null default 'intermediate' check (level in ('beginner', 'intermediate', 'advanced', 'competitive')),
  kind text not null default 'bodybuilding' check (kind in ('bodybuilding', 'powerlifting', 'fitness', 'other')),
  description text not null default '',
  folder text,
  start_date date,
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (client_id is null or start_date is not null)
);
create index programs_coach_idx on public.programs (coach_id, client_id);
create index programs_client_idx on public.programs (client_id, status);

create table public.program_weeks (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete cascade,
  position integer not null check (position > 0),
  unique (program_id, position) deferrable initially deferred
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.program_weeks (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  day integer not null check (day between 1 and 7),
  name text not null default '',
  position integer not null default 1
);
create index workouts_program_idx on public.workouts (program_id);

-- Un esercizio prescritto. group_label unisce superserie/circuiti (es. "D": D1, D2).
create table public.workout_items (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position integer not null,
  group_label text,
  group_kind text check (group_kind in ('superset', 'circuit', 'alternative')),
  set_type text not null default 'reps' check (set_type in ('reps', 'time', 'ramping')),
  sets integer check (sets is null or sets between 0 and 50),
  reps text not null default '',
  rest_seconds integer check (rest_seconds is null or rest_seconds between 0 and 3600),
  weight text not null default '',
  rpe text not null default '',
  rir text not null default '',
  tut text not null default '',
  note text not null default ''
);
create index workout_items_workout_idx on public.workout_items (workout_id, position);

-- ---------------------------------------------------------------------------
-- Progressioni (modelli settimana per settimana) e workout/blocchi salvati
-- ---------------------------------------------------------------------------
create table public.progressions (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  level text not null default 'intermediate' check (level in ('beginner', 'intermediate', 'advanced', 'competitive')),
  folder text,
  -- [{set_type, sets, reps, rest_seconds, weight, rpe, rir, tut, note}] una voce per settimana
  weeks jsonb not null default '[]'::jsonb check (jsonb_typeof(weeks) = 'array'),
  created_at timestamptz not null default now()
);

create table public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  kind text not null default 'workout' check (kind in ('workout', 'block')),
  folder text,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sedute del cliente
-- Le prescrizioni restano anche se il coach modifica il programma: snapshot del nome.
-- ---------------------------------------------------------------------------
create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  program_id uuid references public.programs (id) on delete set null,
  workout_id uuid references public.workouts (id) on delete set null,
  workout_name text not null default '',
  week_position integer,
  day integer,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  skipped boolean not null default false,
  perceived_difficulty integer check (perceived_difficulty between 1 and 10),
  note text not null default '',
  seen_by_coach_at timestamptz
);
create index workout_sessions_client_idx on public.workout_sessions (client_id, started_at desc);
create unique index workout_sessions_open_one on public.workout_sessions (client_id, workout_id) where completed_at is null and not skipped;

create table public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  workout_item_id uuid references public.workout_items (id) on delete set null,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  set_number integer not null check (set_number > 0),
  weight_kg numeric(6, 2) check (weight_kg is null or weight_kg between 0 and 1000),
  reps integer check (reps is null or reps between 0 and 500),
  duration_seconds integer check (duration_seconds is null or duration_seconds between 0 and 36000),
  rpe numeric(3, 1) check (rpe is null or rpe between 1 and 10),
  note text not null default '',
  logged_at timestamptz not null default now(),
  unique (session_id, workout_item_id, set_number)
);
create index set_logs_client_exercise_idx on public.set_logs (client_id, exercise_id, logged_at desc);

create table public.pain_reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  session_id uuid references public.workout_sessions (id) on delete set null,
  body_part text not null check (length(trim(body_part)) > 0),
  intensity integer not null check (intensity between 1 and 10),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table public.executions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  session_id uuid references public.workout_sessions (id) on delete set null,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  storage_path text not null,
  note text not null default '',
  coach_feedback text not null default '',
  seen_at timestamptz,
  created_at timestamptz not null default now()
);

create trigger programs_touch before update on public.programs
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Funzioni di supporto
-- ---------------------------------------------------------------------------
create or replace function public.owns_program(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.programs where id = target and coach_id = auth.uid());
$$;

create or replace function public.can_read_program(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.programs p
    where p.id = target
      and (p.coach_id = auth.uid() or (p.client_id is not null and p.client_id = public.my_client_id() and p.status <> 'draft'))
  );
$$;

-- Salva in un'unica transazione la struttura del programma inviata dall'editor.
-- payload = {weeks:[{id, position, workouts:[{id, day, name, position, items:[{id, exercise_id, ...}]}]}]}
-- Gli id arrivano dall'editor: ciò che esiste si aggiorna, ciò che manca si cancella.
create or replace function public.save_program_structure(target uuid, payload jsonb)
returns void language plpgsql security invoker set search_path = public as $$
declare
  w jsonb;
  wo jsonb;
  it jsonb;
  week_ids uuid[] := '{}';
  workout_ids uuid[] := '{}';
  item_ids uuid[] := '{}';
begin
  if not public.owns_program(target) then
    raise exception 'Programma non trovato' using errcode = '42501';
  end if;

  for w in select * from jsonb_array_elements(coalesce(payload -> 'weeks', '[]'::jsonb)) loop
    insert into public.program_weeks (id, program_id, position)
    values ((w ->> 'id')::uuid, target, (w ->> 'position')::int)
    on conflict (id) do update set position = excluded.position
    where program_weeks.program_id = target;
    if not exists (select 1 from public.program_weeks where id = (w ->> 'id')::uuid and program_id = target) then
      raise exception 'Settimana di un altro programma';
    end if;
    week_ids := week_ids || (w ->> 'id')::uuid;

    for wo in select * from jsonb_array_elements(coalesce(w -> 'workouts', '[]'::jsonb)) loop
      insert into public.workouts (id, week_id, program_id, day, name, position)
      values ((wo ->> 'id')::uuid, (w ->> 'id')::uuid, target, (wo ->> 'day')::int, coalesce(wo ->> 'name', ''), coalesce((wo ->> 'position')::int, 1))
      on conflict (id) do update set week_id = excluded.week_id, day = excluded.day, name = excluded.name, position = excluded.position
      where workouts.program_id = target;
      if not exists (select 1 from public.workouts where id = (wo ->> 'id')::uuid and program_id = target) then
        raise exception 'Workout di un altro programma';
      end if;
      workout_ids := workout_ids || (wo ->> 'id')::uuid;

      for it in select * from jsonb_array_elements(coalesce(wo -> 'items', '[]'::jsonb)) loop
        insert into public.workout_items (
          id, workout_id, program_id, exercise_id, position, group_label, group_kind, set_type,
          sets, reps, rest_seconds, weight, rpe, rir, tut, note)
        values (
          (it ->> 'id')::uuid, (wo ->> 'id')::uuid, target, (it ->> 'exercise_id')::uuid, (it ->> 'position')::int,
          nullif(it ->> 'group_label', ''), nullif(it ->> 'group_kind', ''), coalesce(it ->> 'set_type', 'reps'),
          (it ->> 'sets')::int, coalesce(it ->> 'reps', ''), (it ->> 'rest_seconds')::int,
          coalesce(it ->> 'weight', ''), coalesce(it ->> 'rpe', ''), coalesce(it ->> 'rir', ''),
          coalesce(it ->> 'tut', ''), coalesce(it ->> 'note', ''))
        on conflict (id) do update set
          workout_id = excluded.workout_id, exercise_id = excluded.exercise_id, position = excluded.position,
          group_label = excluded.group_label, group_kind = excluded.group_kind, set_type = excluded.set_type,
          sets = excluded.sets, reps = excluded.reps, rest_seconds = excluded.rest_seconds, weight = excluded.weight,
          rpe = excluded.rpe, rir = excluded.rir, tut = excluded.tut, note = excluded.note
        where workout_items.program_id = target;
        if not exists (select 1 from public.workout_items where id = (it ->> 'id')::uuid and program_id = target) then
          raise exception 'Esercizio di un altro programma';
        end if;
        item_ids := item_ids || (it ->> 'id')::uuid;
      end loop;
    end loop;
  end loop;

  delete from public.workout_items where program_id = target and not (id = any (item_ids));
  delete from public.workouts where program_id = target and not (id = any (workout_ids));
  delete from public.program_weeks where program_id = target and not (id = any (week_ids));
  update public.programs set updated_at = now() where id = target;
end;
$$;

-- Assegna un programma: crea una copia per il cliente, con nuovi id, e la rende attiva.
create or replace function public.assign_program(source uuid, target_client uuid, start date, new_name text default null)
returns uuid language plpgsql security invoker set search_path = public as $$
declare
  src public.programs%rowtype;
  copia uuid := gen_random_uuid();
begin
  select * into src from public.programs where id = source and coach_id = auth.uid();
  if not found or not public.owns_client(target_client) then
    raise exception 'Programma o cliente non trovato' using errcode = '42501';
  end if;

  insert into public.programs (id, coach_id, client_id, source_program_id, name, level, kind, description, start_date, status)
  values (copia, src.coach_id, target_client, src.id, coalesce(nullif(trim(new_name), ''), src.name), src.level, src.kind,
          src.description, start, 'active');

  create temporary table map_ids (old_id uuid primary key, new_id uuid) on commit drop;
  insert into map_ids select id, gen_random_uuid() from public.program_weeks where program_id = source;
  insert into map_ids select id, gen_random_uuid() from public.workouts where program_id = source;

  insert into public.program_weeks (id, program_id, position)
  select m.new_id, copia, w.position from public.program_weeks w join map_ids m on m.old_id = w.id where w.program_id = source;
  insert into public.workouts (id, week_id, program_id, day, name, position)
  select mw.new_id, mk.new_id, copia, w.day, w.name, w.position
  from public.workouts w join map_ids mw on mw.old_id = w.id join map_ids mk on mk.old_id = w.week_id
  where w.program_id = source;
  insert into public.workout_items (workout_id, program_id, exercise_id, position, group_label, group_kind, set_type,
                                    sets, reps, rest_seconds, weight, rpe, rir, tut, note)
  select m.new_id, copia, i.exercise_id, i.position, i.group_label, i.group_kind, i.set_type,
         i.sets, i.reps, i.rest_seconds, i.weight, i.rpe, i.rir, i.tut, i.note
  from public.workout_items i join map_ids m on m.old_id = i.workout_id where i.program_id = source;

  drop table map_ids;
  return copia;
end;
$$;

-- Il cliente completa o riapre solo le proprie sedute; i dati di prescrizione non li tocca.
create or replace function public.protect_session_owner()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and new.client_id is distinct from old.client_id then
    raise exception 'Seduta non modificabile';
  end if;
  return new;
end;
$$;
create trigger workout_sessions_protect before update on public.workout_sessions
  for each row execute function public.protect_session_owner();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.programs enable row level security;
alter table public.program_weeks enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_items enable row level security;
alter table public.progressions enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.set_logs enable row level security;
alter table public.pain_reports enable row level security;
alter table public.executions enable row level security;

create policy programs_coach on public.programs
  for all using (coach_id = auth.uid())
  with check (coach_id = auth.uid() and (client_id is null or public.owns_client(client_id)));
create policy programs_client_read on public.programs
  for select using (client_id is not null and client_id = public.my_client_id() and status <> 'draft');

create policy program_weeks_read on public.program_weeks for select using (public.can_read_program(program_id));
create policy program_weeks_write on public.program_weeks for all
  using (public.owns_program(program_id)) with check (public.owns_program(program_id));
create policy workouts_read on public.workouts for select using (public.can_read_program(program_id));
create policy workouts_write on public.workouts for all
  using (public.owns_program(program_id)) with check (public.owns_program(program_id));
create policy workout_items_read on public.workout_items for select using (public.can_read_program(program_id));
create policy workout_items_write on public.workout_items for all
  using (public.owns_program(program_id))
  with check (public.owns_program(program_id) and public.can_read_exercise(exercise_id));

create policy progressions_coach on public.progressions for all
  using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy workout_templates_coach on public.workout_templates for all
  using (coach_id = auth.uid()) with check (coach_id = auth.uid());

-- Sedute e serie: il cliente scrive le sue, il coach legge (e segna come viste) quelle dei suoi clienti.
create policy sessions_client on public.workout_sessions for all
  using (client_id = public.my_client_id())
  with check (client_id = public.my_client_id() and (program_id is null or public.can_read_program(program_id)));
create policy sessions_coach_read on public.workout_sessions for select using (public.owns_client(client_id));
create policy sessions_coach_update on public.workout_sessions for update
  using (public.owns_client(client_id)) with check (public.owns_client(client_id));

create policy set_logs_client on public.set_logs for all
  using (client_id = public.my_client_id())
  with check (
    client_id = public.my_client_id()
    and exists (select 1 from public.workout_sessions s where s.id = session_id and s.client_id = public.my_client_id())
    and public.can_read_exercise(exercise_id)
  );
create policy set_logs_coach_read on public.set_logs for select using (public.owns_client(client_id));

create policy pain_client on public.pain_reports for all
  using (client_id = public.my_client_id()) with check (client_id = public.my_client_id());
create policy pain_coach_read on public.pain_reports for select using (public.owns_client(client_id));

create policy executions_client on public.executions for all
  using (client_id = public.my_client_id())
  with check (client_id = public.my_client_id() and public.can_read_exercise(exercise_id));
create policy executions_coach_read on public.executions for select using (public.owns_client(client_id));
create policy executions_coach_update on public.executions for update
  using (public.owns_client(client_id)) with check (public.owns_client(client_id));

-- Video di esecuzione caricati dal cliente: <coach_id>/<client_id>/...
insert into storage.buckets (id, name, public, file_size_limit)
values ('executions', 'executions', false, 52428800)
on conflict (id) do nothing;

create policy "executions: il cliente carica nella sua cartella"
  on storage.objects for all
  using (bucket_id = 'executions' and (storage.foldername(name))[1] = public.my_coach_id()::text
         and (storage.foldername(name))[2] = public.my_client_id()::text)
  with check (bucket_id = 'executions' and (storage.foldername(name))[1] = public.my_coach_id()::text
              and (storage.foldername(name))[2] = public.my_client_id()::text);
create policy "executions: il coach legge i video dei suoi clienti"
  on storage.objects for select
  using (bucket_id = 'executions' and (storage.foldername(name))[1] = auth.uid()::text);
