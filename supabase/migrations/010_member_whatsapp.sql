-- WhatsApp number on member profiles (required at signup via app validation).

alter table public.members
  add column if not exists whatsapp text;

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
      major = coalesce(m.major, nullif(u.raw_user_meta_data->>'major', '')),
      whatsapp = coalesce(m.whatsapp, nullif(u.raw_user_meta_data->>'whatsapp', ''))
    from auth.users u
    where m.user_id = uid
      and u.id = uid
      and (
        m.university is null
        or m.major is null
        or m.whatsapp is null
      );

    select * into result from public.members where user_id = uid;
    return result;
  end if;

  insert into public.members (
    user_id,
    email,
    full_name,
    university,
    major,
    whatsapp,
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
    nullif(u.raw_user_meta_data->>'whatsapp', ''),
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
    whatsapp,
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
    nullif(new.raw_user_meta_data->>'whatsapp', ''),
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
