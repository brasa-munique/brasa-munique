-- Member points for event presence (awarded when an admin scans their QR).

alter table public.members
  add column if not exists points integer not null default 0
  check (points >= 0);

create table if not exists public.member_checkins (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  scanned_by uuid not null references public.members (id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists member_checkins_member_id_idx
  on public.member_checkins (member_id, created_at desc);

create index if not exists member_checkins_scanned_by_idx
  on public.member_checkins (scanned_by, created_at desc);

alter table public.member_checkins enable row level security;

drop policy if exists "Admins can read checkins" on public.member_checkins;
create policy "Admins can read checkins"
  on public.member_checkins
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Members can read own checkins" on public.member_checkins;
create policy "Members can read own checkins"
  on public.member_checkins
  for select
  to authenticated
  using (
    member_id in (
      select id from public.members where user_id = auth.uid()
    )
  );

grant select on table public.member_checkins to authenticated;

-- Non-admins cannot change points (or other privileged fields).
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

  if new.points is distinct from old.points then
    raise exception 'Only admins can change points';
  end if;

  return new;
end;
$$;

-- Admin-only check-in: +1 point and write an audit row.
-- Rejects if the same member was checked in within the last 60 seconds
-- (guards against accidental double-taps at the door).
create or replace function public.check_in_member(p_member_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_row public.members;
  member_row public.members;
  recent_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only admins can check in members';
  end if;

  select * into admin_row
  from public.members
  where user_id = auth.uid()
  limit 1;

  if not found then
    raise exception 'Admin member row not found';
  end if;

  select * into member_row
  from public.members
  where member_code = upper(trim(p_member_code))
     or member_code = trim(p_member_code)
  limit 1;

  if not found then
    raise exception 'Member not found';
  end if;

  if member_row.status is distinct from 'approved' and member_row.role is distinct from 'admin' then
    raise exception 'Member is not approved';
  end if;

  select id into recent_id
  from public.member_checkins
  where member_id = member_row.id
    and created_at > now() - interval '60 seconds'
  limit 1;

  if found then
    return jsonb_build_object(
      'ok', false,
      'reason', 'duplicate',
      'member_id', member_row.id,
      'full_name', member_row.full_name,
      'member_code', member_row.member_code,
      'points', member_row.points
    );
  end if;

  update public.members
  set points = points + 1
  where id = member_row.id
  returning * into member_row;

  insert into public.member_checkins (member_id, scanned_by)
  values (member_row.id, admin_row.id);

  return jsonb_build_object(
    'ok', true,
    'member_id', member_row.id,
    'full_name', member_row.full_name,
    'member_code', member_row.member_code,
    'points', member_row.points
  );
end;
$$;

revoke all on function public.check_in_member(text) from public;
grant execute on function public.check_in_member(text) to authenticated;
