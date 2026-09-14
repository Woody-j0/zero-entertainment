create table if not exists commercial_ads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client text not null,
  image_url text,
  link_url text,
  status text not null default 'pending', -- pending, approved, declined
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table commercial_ads enable row level security;

create policy "Public read approved ads" on commercial_ads
  for select using (status = 'approved' or public.is_staff_role());

create policy "Staff can manage ads" on commercial_ads
  for all using (public.is_staff_role()) with check (public.is_staff_role());
