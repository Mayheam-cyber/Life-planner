-- Private access: only emails listed in public.allowed_emails may sign up or read data.

begin;

create table public.allowed_emails (
  email text primary key check (email = lower(btrim(email)) and email <> ''),
  created_at timestamptz not null default now()
);

alter table public.allowed_emails enable row level security;
-- No policies and no grants: clients can never read or write this table.
revoke all on public.allowed_emails from anon, authenticated;

-- Used by RLS policies on every personal table.
create function public.is_allowed_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_emails a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_allowed_user() from public, anon;
grant execute on function public.is_allowed_user() to authenticated;

-- Before-user-created hook: rejects sign-ups (email link and OAuth) for any email not on the list.
-- Enable it in Supabase: Authentication > Auth Hooks > Before User Created > Postgres function.
create function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  candidate text := lower(btrim(coalesce(event -> 'user' ->> 'email', '')));
begin
  if candidate = '' or not exists (
    select 1 from public.allowed_emails a where a.email = candidate
  ) then
    return jsonb_build_object(
      'error',
      jsonb_build_object('message', 'This app is private.', 'http_code', 403)
    );
  end if;

  return '{}'::jsonb;
end;
$$;

revoke all on function public.hook_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;

commit;
