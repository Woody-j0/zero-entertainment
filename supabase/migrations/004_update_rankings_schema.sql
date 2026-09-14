-- Migration to update rankings schema
-- Drop existing table
drop table if exists rankings cascade;

-- Create table with references to artists and new columns matching page-zero.tsx
create table rankings (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade not null,
  position integer not null,
  trend text check (trend in ('up', 'down', 'stable', 'new')) not null default 'stable',
  editor_note text,
  genre text not null default 'AFROBEATS',
  streams integer not null default 0,
  weeks integer not null default 1,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table rankings enable row level security;

-- Public read policy
create policy "Public read published rankings" on rankings
  for select using (published = true or public.is_staff_role());

-- Admin/Staff write policy
create policy "Staff can manage rankings" on rankings
  for all using (public.is_staff_role()) with check (public.is_staff_role());

-- Seed data for new rankings linked to artists
insert into rankings (artist_id, position, trend, editor_note, genre, streams, weeks, published)
select id, 1, 'up', 'Dominating the charts with his new album', genre, 125000000, 8, true
from artists where name = 'Burna Boy' limit 1;

insert into rankings (artist_id, position, trend, editor_note, genre, streams, weeks, published)
select id, 2, 'down', 'Steady streaming numbers', genre, 98000000, 12, true
from artists where name = 'Wizkid' limit 1;

insert into rankings (artist_id, position, trend, editor_note, genre, streams, weeks, published)
select id, 3, 'stable', 'Unshakable presence in the top 3', genre, 87500000, 15, true
from artists where name = 'Olamide' limit 1;

insert into rankings (artist_id, position, trend, editor_note, genre, streams, weeks, published)
select id, 4, 'up', 'On the rise with different patterns', genre, 72000000, 6, true
from artists where name = 'Seyi Vibez' limit 1;

insert into rankings (artist_id, position, trend, editor_note, genre, streams, weeks, published)
select id, 5, 'up', 'Gaining massive international streams', genre, 65000000, 10, true
from artists where name = 'Tems' limit 1;
