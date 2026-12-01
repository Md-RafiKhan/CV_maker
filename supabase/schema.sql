-- Country CV Maker: Supabase schema.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Safe to run again (uses IF NOT EXISTS / OR REPLACE / DROP POLICY IF EXISTS).

-- 1) Profiles: one row per user, created automatically at sign-up --------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 80),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2) CVs: many per user ---------------------------------------------------------
create table if not exists public.cvs (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id          text not null check (id ~ '^cv_[a-z0-9]{3,40}$'),
  name        text not null default 'Untitled CV' check (char_length(name) <= 60),
  country     text not null check (country in ('us','uk','de','fr','gulf','eu','bd')),
  data        jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 700000),
  updated_at  bigint not null,               -- milliseconds, set by the app
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists cvs_user_updated_idx on public.cvs (user_id, updated_at desc);

-- 3) Row Level Security: every user can touch only their own rows -----------------
alter table public.profiles enable row level security;
alter table public.cvs      enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "cvs_select_own" on public.cvs;
drop policy if exists "cvs_insert_own" on public.cvs;
drop policy if exists "cvs_update_own" on public.cvs;
drop policy if exists "cvs_delete_own" on public.cvs;
create policy "cvs_select_own" on public.cvs for select to authenticated using (user_id = (select auth.uid()));
create policy "cvs_insert_own" on public.cvs for insert to authenticated with check (user_id = (select auth.uid()));
create policy "cvs_update_own" on public.cvs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "cvs_delete_own" on public.cvs for delete to authenticated using (user_id = (select auth.uid()));

-- Signed-out visitors get nothing.
revoke all on public.profiles from anon;
revoke all on public.cvs      from anon;
grant select, update                   on public.profiles to authenticated;
grant select, insert, update, delete   on public.cvs      to authenticated;

-- 4) Create the profile when someone signs up --------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5) Limit each user to 50 CVs ------------------------------------------------------
create or replace function public.limit_cvs_per_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.cvs where user_id = new.user_id) >= 50 then
    raise exception 'You can keep up to 50 CVs.';
  end if;
  return new;
end $$;

drop trigger if exists cvs_limit on public.cvs;
create trigger cvs_limit before insert on public.cvs
  for each row execute function public.limit_cvs_per_user();

-- 6) "Delete my account": the app calls this after re-checking the password ----------
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not logged in.'; end if;
  delete from auth.users where id = auth.uid();   -- cascades to profiles and cvs
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Backfill: profiles for users who signed up before this script ran.
insert into public.profiles (id, full_name)
select u.id, left(coalesce(u.raw_user_meta_data ->> 'full_name', ''), 80) from auth.users u
on conflict (id) do nothing;
