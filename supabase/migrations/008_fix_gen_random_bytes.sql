-- Fix: generate_member_code used gen_random_bytes without the extensions schema.
-- On Supabase, pgcrypto lives in `extensions`, and functions with
-- `search_path = public` cannot see it — so ensure_member / signup break.

do $$
begin
  create extension if not exists pgcrypto with schema extensions;
exception
  when duplicate_object then
    null;
  when others then
    -- Already installed in another schema (e.g. public) — search_path covers both.
    null;
end;
$$;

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

-- Refresh ensure_member so new signups / account opens can create the row.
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
    update public.members m
    set
      university = coalesce(m.university, nullif(u.raw_user_meta_data->>'university', '')),
      major = coalesce(m.major, nullif(u.raw_user_meta_data->>'major', ''))
    from auth.users u
    where m.user_id = uid
      and u.id = uid
      and (m.university is null or m.major is null);

    select * into result from public.members where user_id = uid;
    return result;
  end if;

  insert into public.members (
    user_id,
    email,
    full_name,
    university,
    major,
    member_code,
    status,
    role
  )
  select
    u.id,
    u.email,
    coalesce(
      nullif(u.raw_user_meta_data->>'full_name', ''),
      nullif(u.raw_user_meta_data->>'name', '')
    ),
    nullif(u.raw_user_meta_data->>'university', ''),
    nullif(u.raw_user_meta_data->>'major', ''),
    public.generate_member_code(),
    'pending',
    'member'
  from auth.users u
  where u.id = uid
  returning * into result;

  return result;
end;
$$;

revoke all on function public.ensure_member() from public;
grant execute on function public.ensure_member() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  insert into public.members (
    user_id,
    email,
    full_name,
    university,
    major,
    member_code,
    status,
    role
  )
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', '')
    ),
    nullif(new.raw_user_meta_data->>'university', ''),
    nullif(new.raw_user_meta_data->>'major', ''),
    public.generate_member_code(),
    'pending',
    'member'
  )
  on conflict (user_id) do nothing;
  return new;
exception
  when others then
    raise warning 'handle_new_user failed for %: %', new.id, SQLERRM;
    return new;
end;
$$;
