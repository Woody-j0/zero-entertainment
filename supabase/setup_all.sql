-- Zero Entertainment — Complete Database Setup for New Supabase Project
-- Run this entire script once in your new Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Staff Profiles
create table if not exists staff_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('staff', 'admin')),
  full_name text,
  created_at timestamptz not null default now()
);

-- 2. Articles (News, Sports, Events, Fashion, Videos, Music)
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'NEWS',
  author text not null default 'Zero Entertainment',
  read_time text not null default '3 min read',
  hot boolean not null default false,
  featured boolean not null default false,
  published boolean not null default false,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Artists
create table if not exists artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  genre text not null default 'AFROBEATS',
  location text not null default 'Sierra Leone',
  bio text,
  followers integer not null default 0,
  songs integer not null default 0,
  verified boolean not null default false,
  published boolean not null default false,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Songs / Music Releases
create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  genre text not null default 'AFROBEATS',
  duration text not null default '3:00',
  plays integer not null default 0,
  new_release boolean not null default false,
  hot boolean not null default false,
  published boolean not null default false,
  audio_url text,
  cover_url text,
  streaming_links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Rankings / Charts
create table if not exists rankings (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade not null,
  song_title text,
  cover_url text,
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

-- 6. Beats Store
create table if not exists beats (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  producer text not null,
  genre text not null default 'AFROBEATS',
  price_mp3 numeric not null default 0,
  price_wav numeric,
  cover_url text,
  audio_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Shop Products
create table if not exists products (
  id text primary key default ('prod-' || substr(gen_random_uuid()::text, 1, 8)),
  title text not null,
  brand text not null default 'Zero Clothing',
  category text not null default 'Apparel & Merch',
  price numeric not null default 0,
  price_usd numeric,
  image_url text,
  description text,
  stock integer not null default 0,
  status text not null default 'In Stock',
  created_at timestamptz not null default now()
);

-- 8. Shop Orders
create table if not exists orders (
  id text primary key,
  customer_name text not null,
  email text,
  phone text not null,
  address text,
  items jsonb not null default '[]'::jsonb,
  total_amount numeric not null default 0,
  payment_method text not null default 'Orange Money',
  payment_number text,
  transaction_ref text,
  status text not null default 'Pending Verification',
  created_at timestamptz not null default now()
);

-- 9. Commercial Ads
create table if not exists commercial_ads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client text not null,
  image_url text,
  link_url text,
  status text not null default 'pending',
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Commercial Inquiries
create table if not exists commercial_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  package text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- 11. Sports Posts
create table if not exists sports_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'FOOTBALL',
  author text not null default 'Zero Sports',
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper for RLS staff role checks
create or replace function public.is_staff_role() returns boolean language sql stable as $$
  select (
    auth.role() = 'service_role'
    or auth.jwt() -> 'user_metadata' ->> 'role' = 'staff'
    or auth.jwt() -> 'user_metadata' ->> 'role' = 'admin'
  );
$$;

-- Enable RLS
alter table articles enable row level security;
alter table artists enable row level security;
alter table songs enable row level security;
alter table rankings enable row level security;
alter table beats enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table commercial_ads enable row level security;
alter table commercial_inquiries enable row level security;
alter table sports_posts enable row level security;

-- Public read policies
create policy "Public read published articles" on articles for select using (published = true or public.is_staff_role());
create policy "Public read published artists" on artists for select using (published = true or public.is_staff_role());
create policy "Public read published songs" on songs for select using (published = true or public.is_staff_role());
create policy "Public read published rankings" on rankings for select using (published = true or public.is_staff_role());
create policy "Public read available beats" on beats for select using (is_available = true or public.is_staff_role());
create policy "Public read products" on products for select using (true);
create policy "Public read active ads" on commercial_ads for select using (status in ('active', 'approved') or public.is_staff_role());
create policy "Public read published sports" on sports_posts for select using (published = true or public.is_staff_role());
create policy "Public insert orders" on orders for insert with check (true);
create policy "Public insert commercial inquiries" on commercial_inquiries for insert with check (true);

-- Staff/Admin full management policies
create policy "Staff manage articles" on articles for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage artists" on artists for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage songs" on songs for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage rankings" on rankings for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage beats" on beats for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage products" on products for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage orders" on orders for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage ads" on commercial_ads for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage inquiries" on commercial_inquiries for all using (public.is_staff_role()) with check (public.is_staff_role());
create policy "Staff manage sports" on sports_posts for all using (public.is_staff_role()) with check (public.is_staff_role());
