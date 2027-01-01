-- Sample-data flag (so "Remove sample data" only touches sample rows) and per-user Home layout.

alter table public.events add column is_sample boolean not null default false;
alter table public.habits add column is_sample boolean not null default false;
alter table public.routine_items add column is_sample boolean not null default false;
alter table public.goals add column is_sample boolean not null default false;

alter table public.preferences
  add column home_layout jsonb
  check (home_layout is null or jsonb_typeof(home_layout) = 'object');
