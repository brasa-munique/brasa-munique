-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query).
-- Creates members linked to auth users, with a unique member_code for QR / Wallet.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  member_code text not null unique,
  full_name text,
  email text,
  avatar_url text,
  title text,
  university text,
  major text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  role text not null default 'member'
    check (role in ('member', 'admin')),
  proof_of_study_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists members_member_code_idx on public.members (member_code);

create or replace function public.set_members_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists members_set_updated_at on public.members;
create trigger members_set_updated_at
  before update on public.members
  for each row
  execute function public.set_members_updated_at();

create or replace function public.generate_member_code()
returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  candidate text;
  attempts int := 0;
begin
  loop
    candidate := 'BM-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8));
    exit when not exists (select 1 from public.members where member_code = candidate);
    attempts := attempts + 1;
    if attempts > 20 then
      raise exception 'Could not generate unique member_code';
    end if;
  end loop;
  return candidate;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  insert into public.members (user_id, email, full_name, member_code)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', '')
    ),
    public.generate_member_code()
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Backfill members for users who already signed up before this migration.
insert into public.members (user_id, email, full_name, member_code)
select
  u.id,
  u.email,
  coalesce(
    nullif(u.raw_user_meta_data->>'full_name', ''),
    nullif(u.raw_user_meta_data->>'name', '')
  ),
  public.generate_member_code()
from auth.users u
where not exists (
  select 1 from public.members m where m.user_id = u.id
);

create or replace function public.ensure_member()
returns public.members
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  result public.members;
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  select * into result from public.members where user_id = uid;
  if found then
    return result;
  end if;

  insert into public.members (user_id, email, full_name, member_code)
  select
    u.id,
    u.email,
    coalesce(
      nullif(u.raw_user_meta_data->>'full_name', ''),
      nullif(u.raw_user_meta_data->>'name', '')
    ),
    public.generate_member_code()
  from auth.users u
  where u.id = uid
  returning * into result;

  return result;
end;
$$;

revoke all on function public.ensure_member() from public;
grant execute on function public.ensure_member() to authenticated;

grant usage on schema public to authenticated;
grant select, update on table public.members to authenticated;

alter table public.members enable row level security;

drop policy if exists "Members can read own row" on public.members;
create policy "Members can read own row"
  on public.members
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Members can update own profile" on public.members;
create policy "Members can update own profile"
  on public.members
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
