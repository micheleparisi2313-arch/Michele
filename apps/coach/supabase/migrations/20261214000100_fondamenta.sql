-- MP Coaching · Fase 1: fondamenta
-- Profili, coach, clienti (anagrafica, dati clinici, tipologie, azioni, eventi, file),
-- inviti e libreria esercizi. Ogni tabella ha RLS: il coach vede solo i suoi dati,
-- il cliente solo i propri.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profili e coach
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('coach', 'client')),
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table public.coaches (
  id uuid primary key references public.profiles (id) on delete cascade,
  display_name text not null default '',
  business_name text not null default 'MP Coaching',
  transfer_code text not null unique
    default upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 4) || '-' || substr(encode(gen_random_bytes(4), 'hex'), 1, 4)),
  client_limit integer not null default 100 check (client_limit > 0),
  hide_base_exercises boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Clienti
-- ---------------------------------------------------------------------------
create table public.client_types (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  color text not null default '#1E3B30',
  created_at timestamptz not null default now(),
  unique (coach_id, name)
);

create table public.action_types (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  color text not null default '#B8732E',
  created_at timestamptz not null default now(),
  unique (coach_id, name)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete set null,
  first_name text not null check (length(trim(first_name)) > 0),
  last_name text not null check (length(trim(last_name)) > 0),
  email text not null check (position('@' in email) > 1),
  birth_date date not null,
  sex text not null check (sex in ('M', 'F', 'X')),
  language text not null default 'it',
  phone text,
  city text,
  address text,
  tax_code text,
  height_cm numeric(5, 1) check (height_cm is null or height_cm between 50 and 260),
  chat_enabled boolean not null default true,
  skip_signup_automations boolean not null default false,
  active boolean not null default true,
  notes text not null default '',
  -- Dati clinici: anamnesi patologica, alimentare, personale, familiare, terapie, allergeni
  clinical jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (coach_id, email)
);
create index clients_coach_idx on public.clients (coach_id, active);

create table public.client_type_links (
  client_id uuid not null references public.clients (id) on delete cascade,
  type_id uuid not null references public.client_types (id) on delete cascade,
  primary key (client_id, type_id)
);

create table public.client_actions (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  action_type_id uuid references public.action_types (id) on delete set null,
  title text not null check (length(trim(title)) > 0),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'waiting', 'done')),
  due_date date,
  amount numeric(10, 2),
  created_at timestamptz not null default now()
);
create index client_actions_coach_idx on public.client_actions (coach_id, status, due_date);

create table public.client_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  event_date date not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table public.client_files (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references public.coaches (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(18), 'hex'),
  expires_at timestamptz not null default now() + interval '14 days',
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Libreria esercizi
-- coach_id null = libreria di base MP Coaching, visibile a tutti i coach.
-- ---------------------------------------------------------------------------
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid references public.coaches (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text not null default '',
  movement_type text not null check (movement_type in ('compound', 'isolation', 'core', 'cardio', 'mobility')),
  equipment text not null check (equipment in ('barbell', 'dumbbell_kettlebell', 'machine', 'cable', 'bodyweight', 'other')),
  pattern text check (pattern in ('squat', 'hinge', 'lunge', 'horizontal_push', 'vertical_push', 'horizontal_pull', 'vertical_pull', 'carry', 'rotation', 'anti_rotation')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exercises_coach_idx on public.exercises (coach_id);
create unique index exercises_name_per_owner on public.exercises (coalesce(coach_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));

create table public.exercise_muscles (
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  muscle_group text not null check (muscle_group in (
    'abductors', 'abs', 'adductors', 'forearms', 'biceps', 'cardio', 'circuits', 'conditioning',
    'lats', 'hamstrings', 'glutes', 'mobility', 'chest', 'calves', 'quads', 'shoulders',
    'total_body', 'traps', 'triceps')),
  volume numeric(2, 1) not null check (volume in (1, 0.5)),
  primary key (exercise_id, muscle_group)
);

create table public.exercise_assets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  kind text not null check (kind in ('link', 'file')),
  title text not null check (length(trim(title)) > 0),
  url text,
  storage_path text,
  created_at timestamptz not null default now(),
  check ((kind = 'link' and url is not null) or (kind = 'file' and storage_path is not null))
);

create table public.exercise_alternatives (
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  alternative_id uuid not null references public.exercises (id) on delete cascade,
  primary key (exercise_id, alternative_id),
  check (exercise_id <> alternative_id)
);

-- ---------------------------------------------------------------------------
-- Funzioni di supporto per RLS (security definer per evitare ricorsione)
-- ---------------------------------------------------------------------------
create or replace function public.is_coach()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.coaches where id = auth.uid());
$$;

create or replace function public.owns_client(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clients where id = target and coach_id = auth.uid());
$$;

create or replace function public.my_client_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.clients where user_id = auth.uid() and active;
$$;

create or replace function public.my_coach_id()
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select id from public.coaches where id = auth.uid()),
    (select coach_id from public.clients where user_id = auth.uid() and active)
  );
$$;

create or replace function public.can_read_exercise(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.exercises e
    where e.id = target and (e.coach_id is null or e.coach_id = public.my_coach_id())
  );
$$;

create or replace function public.owns_exercise(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.exercises where id = target and coach_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Nuovi utenti: un coach si registra dal sito, un cliente da un invito.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  invite_token text := new.raw_user_meta_data ->> 'invite_token';
  full_name text := coalesce(new.raw_user_meta_data ->> 'full_name', '');
  inv public.invites%rowtype;
begin
  if invite_token is not null then
    select * into inv from public.invites
      where token = invite_token and accepted_at is null and expires_at > now()
      for update;
    if not found then
      raise exception 'Invito non valido o scaduto';
    end if;
    insert into public.profiles (id, role, full_name) values (new.id, 'client', full_name);
    update public.clients set user_id = new.id where id = inv.client_id and user_id is null;
    update public.invites set accepted_at = now() where id = inv.id;
  else
    insert into public.profiles (id, role, full_name) values (new.id, 'coach', full_name);
    insert into public.coaches (id, display_name) values (new.id, full_name);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lettura pubblica di un invito valido (solo i dati che servono alla pagina di registrazione)
create or replace function public.invite_preview(invite_token text)
returns table (first_name text, email text, coach_name text)
language sql stable security definer set search_path = public as $$
  select c.first_name, c.email, co.display_name
  from public.invites i
  join public.clients c on c.id = i.client_id
  join public.coaches co on co.id = i.coach_id
  where i.token = invite_token and i.accepted_at is null and i.expires_at > now();
$$;
grant execute on function public.invite_preview(text) to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger exercises_touch before update on public.exercises
  for each row execute function public.touch_updated_at();

-- Limite clienti attivi per coach
create or replace function public.enforce_client_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  lim integer;
  n integer;
begin
  if new.active and (tg_op = 'INSERT' or not old.active) then
    select client_limit into lim from public.coaches where id = new.coach_id;
    select count(*) into n from public.clients where coach_id = new.coach_id and active and id <> new.id;
    if n >= lim then
      raise exception 'Limite clienti attivi raggiunto (%)', lim;
    end if;
  end if;
  return new;
end;
$$;
create trigger clients_limit before insert or update of active on public.clients
  for each row execute function public.enforce_client_limit();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.coaches enable row level security;
alter table public.client_types enable row level security;
alter table public.action_types enable row level security;
alter table public.clients enable row level security;
alter table public.client_type_links enable row level security;
alter table public.client_actions enable row level security;
alter table public.client_events enable row level security;
alter table public.client_files enable row level security;
alter table public.invites enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_muscles enable row level security;
alter table public.exercise_assets enable row level security;
alter table public.exercise_alternatives enable row level security;

create policy profiles_self on public.profiles
  for select using (id = auth.uid());
create policy profiles_self_update on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy coaches_self on public.coaches
  for select using (id = auth.uid() or id = public.my_coach_id());
create policy coaches_self_update on public.coaches
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Ruolo, limite clienti e codice di trasferimento si cambiano solo lato server (service role).
create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and new.role is distinct from old.role then
    raise exception 'Il ruolo non si può modificare';
  end if;
  return new;
end;
$$;
create or replace function public.protect_coach_fields()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and (new.client_limit is distinct from old.client_limit
      or new.transfer_code is distinct from old.transfer_code) then
    raise exception 'Campo gestito dalla piattaforma';
  end if;
  return new;
end;
$$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_role();
create trigger coaches_protect before update on public.coaches
  for each row execute function public.protect_coach_fields();

create policy client_types_coach on public.client_types
  for all using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy action_types_coach on public.action_types
  for all using (coach_id = auth.uid()) with check (coach_id = auth.uid());

create policy clients_coach on public.clients
  for all using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy clients_self_read on public.clients
  for select using (user_id = auth.uid());

create policy client_type_links_coach on public.client_type_links
  for all using (public.owns_client(client_id)) with check (
    public.owns_client(client_id)
    and exists (select 1 from public.client_types t where t.id = type_id and t.coach_id = auth.uid())
  );

create policy client_actions_coach on public.client_actions
  for all using (coach_id = auth.uid())
  with check (coach_id = auth.uid() and public.owns_client(client_id));

create policy client_events_coach on public.client_events
  for all using (public.owns_client(client_id)) with check (public.owns_client(client_id));
create policy client_files_coach on public.client_files
  for all using (public.owns_client(client_id)) with check (public.owns_client(client_id));

create policy invites_coach on public.invites
  for all using (coach_id = auth.uid())
  with check (coach_id = auth.uid() and public.owns_client(client_id));

create policy exercises_read on public.exercises
  for select using (coach_id is null or coach_id = public.my_coach_id());
create policy exercises_write on public.exercises
  for insert with check (coach_id = auth.uid() and public.is_coach());
create policy exercises_update on public.exercises
  for update using (coach_id = auth.uid()) with check (coach_id = auth.uid());
create policy exercises_delete on public.exercises
  for delete using (coach_id = auth.uid());

create policy exercise_muscles_read on public.exercise_muscles
  for select using (public.can_read_exercise(exercise_id));
create policy exercise_muscles_write on public.exercise_muscles
  for all using (public.owns_exercise(exercise_id)) with check (public.owns_exercise(exercise_id));

create policy exercise_assets_read on public.exercise_assets
  for select using (public.can_read_exercise(exercise_id));
create policy exercise_assets_write on public.exercise_assets
  for all using (public.owns_exercise(exercise_id)) with check (public.owns_exercise(exercise_id));

create policy exercise_alternatives_read on public.exercise_alternatives
  for select using (public.can_read_exercise(exercise_id));
create policy exercise_alternatives_write on public.exercise_alternatives
  for all using (public.owns_exercise(exercise_id))
  with check (public.owns_exercise(exercise_id) and public.can_read_exercise(alternative_id));

-- Il collegamento cliente ↔ account si fa solo accettando un invito.
create or replace function public.protect_client_user()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' and new.user_id is not null then
      raise exception 'Il cliente si collega accettando l''invito';
    end if;
    if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then
      raise exception 'Il cliente si collega accettando l''invito';
    end if;
  end if;
  return new;
end;
$$;
create trigger clients_protect_user before insert or update on public.clients
  for each row execute function public.protect_client_user();
