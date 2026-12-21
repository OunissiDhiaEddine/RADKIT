-- RADKIT access control (Supabase / Postgres).
--
-- Run once in the Supabase dashboard: SQL Editor > New query > paste this file > Run.
-- Safe to run again: it only creates what is missing and replaces the functions.
--
-- Model: every account gets a row in public.profiles with an access status.
--   pending   new request, waiting for an administrator
--   approved  can use the app
--   rejected  request declined
--   revoked   access withdrawn after having been approved
-- Users can read their own row. Administrators can read every row and change
-- statuses, only through the functions below (no direct UPDATE/DELETE grants).

do $$
begin
  if not exists (select 1 from pg_type where typname = 'access_status' and typnamespace = 'public'::regnamespace) then
    create type public.access_status as enum ('pending', 'approved', 'rejected', 'revoked');
  end if;
end $$;

create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,
  full_name     text not null default '',
  profession    text not null default '',
  establishment text not null default '',
  message       text not null default '',
  lang          text not null default 'fr',
  status        public.access_status not null default 'pending',
  is_admin      boolean not null default false,
  requested_at  timestamptz not null default now(),
  decided_at    timestamptz,
  decided_by    uuid references auth.users (id) on delete set null,
  last_seen_at  timestamptz
);

create index if not exists profiles_status_idx on public.profiles (status, requested_at desc);

alter table public.profiles enable row level security;

-- Only reads are granted to signed-in users; every write goes through the functions below.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

-- True when the caller is an approved administrator.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid() and p.status = 'approved'),
    false
  );
$$;

drop policy if exists "profiles: read own row or all if admin" on public.profiles;
create policy "profiles: read own row or all if admin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

-- Creates the access request when someone signs up (co-workers sign in anonymously with a name). Fields come from
-- the user metadata and are trimmed and length-limited here; the status is always 'pending'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, email, full_name, profession, establishment, message, lang)
  values (
    new.id,
    coalesce(new.email, ''),
    left(btrim(coalesce(meta ->> 'full_name', '')), 120),
    left(btrim(coalesce(meta ->> 'profession', '')), 60),
    left(btrim(coalesce(meta ->> 'establishment', '')), 160),
    left(btrim(coalesce(meta ->> 'message', '')), 600),
    case when meta ->> 'lang' = 'en' then 'en' else 'fr' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keeps the profile email in step when a user changes their address.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Administrator action: approve, reject, revoke or restore a user.
create or replace function public.set_access_status(target uuid, new_status public.access_status)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.profiles;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'you cannot change your own access' using errcode = '42501';
  end if;
  update public.profiles
     set status = new_status,
         decided_at = now(),
         decided_by = auth.uid()
   where id = target
  returning * into result;
  if result.id is null then
    raise exception 'user not found' using errcode = 'P0002';
  end if;
  return result;
end;
$$;

-- Administrator action: delete an account entirely (spam requests). Only for accounts
-- that are not approved, so an active user is always revoked first.
create or replace function public.delete_account(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'you cannot delete your own account' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles where id = target and status = 'approved') then
    raise exception 'revoke access before deleting' using errcode = '42501';
  end if;
  delete from auth.users where id = target;
end;
$$;

-- Records when a user last opened the app (shown in the admin dashboard).
create or replace function public.touch_last_seen()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set last_seen_at = now() where id = auth.uid();
$$;

-- Lets the daily keep-alive job wake the database (free projects pause after a week idle).
create or replace function public.ping()
returns boolean
language sql
stable
set search_path = ''
as $$
  select true;
$$;

-- Bootstrap: makes an existing account an approved administrator.
-- Run in the SQL Editor after creating the administrator's email account (Authentication > Users > Add user):
--   select public.make_admin('you@example.com');
create or replace function public.make_admin(user_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
begin
  update public.profiles
     set is_admin = true, status = 'approved', decided_at = now()
   where lower(email) = lower(btrim(user_email));
  get diagnostics n = row_count;
  if n = 0 then
    raise exception 'no account with email %: create it in Authentication > Users first', user_email;
  end if;
  return 'ok: ' || user_email || ' is now an administrator';
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_user_email_change() from public;
revoke all on function public.set_access_status(uuid, public.access_status) from public;
revoke all on function public.delete_account(uuid) from public;
revoke all on function public.touch_last_seen() from public;
revoke all on function public.ping() from public;
revoke all on function public.make_admin(text) from public;

revoke all on function public.is_admin() from anon, authenticated;
revoke all on function public.handle_new_user() from anon, authenticated;
revoke all on function public.handle_user_email_change() from anon, authenticated;
revoke all on function public.make_admin(text) from anon, authenticated;
-- Supabase grants EXECUTE on new functions to anon directly; admin and session RPCs need a signed-in user.
revoke all on function public.set_access_status(uuid, public.access_status) from anon;
revoke all on function public.delete_account(uuid) from anon;
revoke all on function public.touch_last_seen() from anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.set_access_status(uuid, public.access_status) to authenticated;
grant execute on function public.delete_account(uuid) to authenticated;
grant execute on function public.touch_last_seen() to authenticated;
grant execute on function public.ping() to anon, authenticated;

-- ───────────────────────── Suggestion box ─────────────────────────
-- Approved users send suggestions (content corrections, image ideas, bugs, ideas); administrators read them in
-- the admin dashboard. Users read only their own; every write goes through the functions below.
create table if not exists public.suggestions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null default '',
  category text not null default 'other' check (category in ('content', 'image', 'bug', 'idea', 'other')),
  incidence_id text check (incidence_id is null or char_length(incidence_id) <= 60),
  body text not null check (char_length(body) between 3 and 2000),
  status text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index if not exists suggestions_created_at_idx on public.suggestions (created_at desc);
create index if not exists suggestions_user_id_idx on public.suggestions (user_id);

alter table public.suggestions enable row level security;
revoke all on table public.suggestions from anon, authenticated;
grant select on table public.suggestions to authenticated;

drop policy if exists "suggestions: read own or all if admin" on public.suggestions;
create policy "suggestions: read own or all if admin"
  on public.suggestions for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

-- Approved user action: send a suggestion. At most 20 a day per user.
create or replace function public.submit_suggestion(p_category text, p_body text, p_incidence_id text default null)
returns public.suggestions
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.profiles;
  result public.suggestions;
begin
  select * into me from public.profiles where id = auth.uid() and status = 'approved';
  if me.id is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if (select count(*) from public.suggestions s where s.user_id = me.id and s.created_at > now() - interval '1 day') >= 20 then
    raise exception 'too many suggestions today' using errcode = '54000';
  end if;
  insert into public.suggestions (user_id, author_name, category, incidence_id, body)
  values (
    me.id,
    left(coalesce(nullif(btrim(me.full_name), ''), me.email, ''), 120),
    case when p_category in ('content', 'image', 'bug', 'idea', 'other') then p_category else 'other' end,
    nullif(left(btrim(coalesce(p_incidence_id, '')), 60), ''),
    left(btrim(p_body), 2000)
  )
  returning * into result;
  return result;
end;
$$;

-- Administrator action: mark a suggestion new, read or done.
create or replace function public.set_suggestion_status(target bigint, new_status text)
returns public.suggestions
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.suggestions;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if new_status not in ('new', 'read', 'done') then
    raise exception 'bad status' using errcode = '22023';
  end if;
  update public.suggestions
     set status = new_status,
         handled_at = case when new_status = 'new' then null else now() end
   where id = target
  returning * into result;
  if result.id is null then
    raise exception 'suggestion not found' using errcode = 'P0002';
  end if;
  return result;
end;
$$;

-- Administrator action: delete a suggestion.
create or replace function public.delete_suggestion(target bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  delete from public.suggestions where id = target;
end;
$$;

revoke all on function public.submit_suggestion(text, text, text) from public, anon;
revoke all on function public.set_suggestion_status(bigint, text) from public, anon;
revoke all on function public.delete_suggestion(bigint) from public, anon;
grant execute on function public.submit_suggestion(text, text, text) to authenticated;
grant execute on function public.set_suggestion_status(bigint, text) to authenticated;
grant execute on function public.delete_suggestion(bigint) to authenticated;
