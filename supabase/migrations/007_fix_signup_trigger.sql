-- Repair: ensure study fields exist and auth signup trigger cannot 500.
-- Safe to re-run even if 005/006 were applied partially.

alter table public.members
  add column if not exists university text;

alter table public.members
  add column if not exists major text;

alter table public.members
  add column if not exists proof_of_study_url text;

alter table public.members
  alter column status set default 'pending';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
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
