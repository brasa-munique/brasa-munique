-- Fix: allow authenticated users to read/update their own members rows.
-- RLS policies alone are not enough without table GRANTs.

grant usage on schema public to authenticated;

grant select, update on table public.members to authenticated;

-- Keep policies in sync (safe to re-run).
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
