-- Personal tables. Every row carries user_id; RLS requires the owner AND an allowed email.

begin;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles ---------------------------------------------------------------
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- preferences ------------------------------------------------------------
create table public.preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  accent text not null default 'plum' check (accent in ('plum', 'rose', 'clay', 'forest')),
  default_year integer check (default_year between 1900 and 2200),
  week_starts_on smallint not null default 1 check (week_starts_on between 0 and 6),
  sidebar_collapsed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- events -----------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  notes text check (char_length(notes) <= 5000),
  location text check (char_length(location) <= 200),
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  color text not null default 'lavender' check (color in ('pink', 'peach', 'lavender', 'mint')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);
create index events_user_starts_idx on public.events (user_id, starts_at);

-- habits -----------------------------------------------------------------
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 1000),
  color text not null default 'mint' check (color in ('pink', 'peach', 'lavender', 'mint')),
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index habits_user_idx on public.habits (user_id, sort_order);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null,
  log_date date not null,
  note text check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  unique (habit_id, log_date),
  -- the parent habit must belong to the same user
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);
create index habit_logs_user_date_idx on public.habit_logs (user_id, log_date);

-- routines ---------------------------------------------------------------
create table public.routine_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  routine text not null default 'morning' check (routine in ('morning', 'evening', 'weekly_reset', 'custom')),
  name text not null check (char_length(name) between 1 and 160),
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}'
    check (days_of_week <@ array[0,1,2,3,4,5,6]::smallint[]),
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index routine_items_user_idx on public.routine_items (user_id, routine, sort_order);

create table public.routine_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  routine_item_id uuid not null,
  log_date date not null,
  created_at timestamptz not null default now(),
  unique (routine_item_id, log_date),
  foreign key (routine_item_id, user_id) references public.routine_items (id, user_id) on delete cascade
);
create index routine_logs_user_date_idx on public.routine_logs (user_id, log_date);

-- goals (any year) ---------------------------------------------------------
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  year integer not null check (year between 1900 and 2200),
  title text not null check (char_length(title) between 1 and 200),
  description text check (char_length(description) <= 5000),
  category text check (char_length(category) <= 60),
  status text not null default 'active' check (status in ('active', 'done', 'paused', 'dropped')),
  progress smallint not null default 0 check (progress between 0 and 100),
  target_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index goals_user_year_idx on public.goals (user_id, year, sort_order);

-- updated_at triggers ----------------------------------------------------
create trigger set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.preferences for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.events for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.habits for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.routine_items for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.goals for each row execute function public.set_updated_at();

-- RLS + grants -----------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'preferences', 'events', 'habits', 'habit_logs',
    'routine_items', 'routine_logs', 'goals'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using (user_id = (select auth.uid()) and (select public.is_allowed_user()))
         with check (user_id = (select auth.uid()) and (select public.is_allowed_user()))',
      t || '_owner_allowed', t
    );
  end loop;
end;
$$;

-- Create profile + preferences for each new (already allow-listed) user ---
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (user_id) do nothing;

  insert into public.preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

commit;
