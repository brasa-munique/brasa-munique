-- Adds optional board/admin title (e.g. "Head of IT") for members.

alter table public.members
  add column if not exists title text;
