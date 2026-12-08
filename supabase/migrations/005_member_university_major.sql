-- Adds university and major to member profiles.

alter table public.members
  add column if not exists university text;

alter table public.members
  add column if not exists major text;
