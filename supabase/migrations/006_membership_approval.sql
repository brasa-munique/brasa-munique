-- Membership approval + proof of study uploads.

alter table public.members
  alter column status set default 'pending';

alter table public.members
  add column if not exists university text;

alter table public.members
  add column if not exists major text;

alter table public.members
  add column if not exists proof_of_study_url text;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.members
    where user_id = auth.uid()
      and role = 'admin'
      and status = 'approved'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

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
    -- Never block auth signup if member row creation fails; ensure_member() can repair.
    raise warning 'handle_new_user failed for %: %', new.id, SQLERRM;
    return new;
end;
$$;

create or replace function public.ensure_member()
returns public.members
language plpgsql
security definer
set search_path = public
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
    -- Sync university/major from auth metadata if still empty.
    update public.members m
    set
      university = coalesce(m.university, nullif(u.raw_user_meta_data->>'university', '')),
      major = coalesce(m.major, nullif(u.raw_user_meta_data->>'major', ''))
    from auth.users u
    where m.user_id = uid
      and u.id = uid
      and (m.university is null or m.major is null)
    returning m.* into result;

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

drop policy if exists "Members can read own row" on public.members;
create policy "Members can read own row"
  on public.members
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Members can update own profile" on public.members;
create policy "Members can update own profile"
  on public.members
  for update
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Private proof-of-study documents
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'proofs',
  'proofs',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members can upload own proof" on storage.objects;
create policy "Members can upload own proof"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members can update own proof" on storage.objects;
create policy "Members can update own proof"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members and admins can read proofs" on storage.objects;
create policy "Members and admins can read proofs"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- Non-admins cannot change status or role (prevents self-approval).
create or replace function public.guard_member_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if new.status is distinct from old.status then
    -- Applicants may move rejected → pending when resubmitting proof.
    if not (old.status = 'rejected' and new.status = 'pending') then
      raise exception 'Only admins can change membership status';
    end if;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Only admins can change member role';
  end if;

  if new.member_code is distinct from old.member_code then
    raise exception 'Member code cannot be changed';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_member_privileged_fields on public.members;
create trigger guard_member_privileged_fields
  before update on public.members
  for each row
  execute function public.guard_member_privileged_fields();
