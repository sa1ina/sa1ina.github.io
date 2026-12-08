-- setup.sql — run this once in Supabase: SQL Editor → New query → paste → Run.
-- It creates the community garden table and the rules that keep it safe.

create table if not exists public.garden_pieces (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  kind        text not null check (kind in ('flower', 'strand')),
  piece       jsonb not null check (pg_column_size(piece) < 60000),
  x           real not null check (x between 0 and 100),
  y           real not null check (y between 0 and 100),
  maker       text not null check (char_length(btrim(maker)) between 1 and 40),
  site        text check (site is null or (char_length(site) <= 200 and site ~* '^https?://')),
  approved    boolean not null default false
);

create index if not exists garden_pieces_approved_created
  on public.garden_pieces (approved, created_at desc);

-- Row Level Security: visitors can only read approved pieces and add new
-- (unapproved) ones. Nobody but you can edit, approve or delete.
alter table public.garden_pieces enable row level security;

drop policy if exists "visitors see approved pieces" on public.garden_pieces;
create policy "visitors see approved pieces"
  on public.garden_pieces for select
  to anon
  using (approved = true);

drop policy if exists "visitors plant pieces for review" on public.garden_pieces;
create policy "visitors plant pieces for review"
  on public.garden_pieces for insert
  to anon
  with check (approved = false);

revoke all on public.garden_pieces from anon, authenticated;
grant select, insert on public.garden_pieces to anon;
