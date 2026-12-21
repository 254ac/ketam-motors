-- KETAM MOTORS: initial marketplace schema
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create table if not exists public.dealers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  business_name text not null,
  contact_name text not null,
  phone text not null,
  email text,
  location text not null,
  county text not null default 'Mombasa',
  description text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  make text not null,
  model text not null,
  trim text,
  year integer not null check (year between 1980 and 2100),
  price_kes bigint not null check (price_kes > 0),
  hire_purchase_price_kes bigint check (hire_purchase_price_kes is null or hire_purchase_price_kes > 0),
  mileage_km integer check (mileage_km is null or mileage_km >= 0),
  fuel_type text,
  transmission text,
  body_type text,
  condition text,
  location text not null,
  county text not null default 'Mombasa',
  description text,
  image_urls text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('draft','pending','active','sold','rejected','archived')),
  featured boolean not null default false,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles(id) on delete set null,
  buyer_name text not null,
  buyer_phone text not null,
  buyer_email text,
  message text,
  preferred_viewing_at timestamptz,
  status text not null default 'new'
    check (status in ('new','contacted','viewing_arranged','closed','spam')),
  created_at timestamptz not null default now()
);

create index if not exists vehicles_public_search_idx
  on public.vehicles(status, county, make, model, year);
create index if not exists vehicles_dealer_idx on public.vehicles(dealer_id);
create index if not exists enquiries_vehicle_idx on public.enquiries(vehicle_id, created_at desc);

drop trigger if exists dealers_updated_at on public.dealers;
create trigger dealers_updated_at before update on public.dealers
for each row execute function public.set_updated_at();
drop trigger if exists vehicles_updated_at on public.vehicles;
create trigger vehicles_updated_at before update on public.vehicles
for each row execute function public.set_updated_at();

alter table public.dealers enable row level security;
alter table public.vehicles enable row level security;
alter table public.enquiries enable row level security;

-- Public sees only active vehicles belonging to verified dealers.
drop policy if exists "Public can view approved vehicles" on public.vehicles;
create policy "Public can view approved vehicles" on public.vehicles
for select using (
  status = 'active' and exists (
    select 1 from public.dealers d
    where d.id = dealer_id and d.verification_status = 'verified'
  )
);

-- Dealer owners can view their own dealer record and their own vehicle records.
drop policy if exists "Dealers can view own profile" on public.dealers;
create policy "Dealers can view own profile" on public.dealers
for select to authenticated using (user_id = auth.uid());
drop policy if exists "Dealers can register" on public.dealers;
create policy "Dealers can register" on public.dealers
for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Dealers can update own profile" on public.dealers;
create policy "Dealers can update own profile" on public.dealers
for update to authenticated using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Dealers can view own vehicles" on public.vehicles;
create policy "Dealers can view own vehicles" on public.vehicles
for select to authenticated using (
  exists (select 1 from public.dealers d where d.id = dealer_id and d.user_id = auth.uid())
);
drop policy if exists "Dealers can submit own vehicles" on public.vehicles;
create policy "Dealers can submit own vehicles" on public.vehicles
for insert to authenticated with check (
  status in ('draft','pending') and exists (
    select 1 from public.dealers d where d.id = dealer_id
      and d.user_id = auth.uid() and d.verification_status = 'verified'
  )
);
drop policy if exists "Dealers can edit own unapproved vehicles" on public.vehicles;
create policy "Dealers can edit own unapproved vehicles" on public.vehicles
for update to authenticated using (
  status in ('draft','pending') and exists (
    select 1 from public.dealers d where d.id = dealer_id and d.user_id = auth.uid()
  )
) with check (
  status in ('draft','pending') and exists (
    select 1 from public.dealers d where d.id = dealer_id and d.user_id = auth.uid()
  )
);

-- Admin access is granted only through trusted app_metadata, never user-editable metadata.
drop policy if exists "Admins manage dealers" on public.dealers;
create policy "Admins manage dealers" on public.dealers
for all to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins manage vehicles" on public.vehicles;
create policy "Admins manage vehicles" on public.vehicles
for all to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Anyone may submit a buyer enquiry; only admins and the relevant verified dealer can read it.
drop policy if exists "Anyone can submit enquiries" on public.enquiries;
create policy "Anyone can submit enquiries" on public.enquiries
for insert to anon, authenticated with check (true);
drop policy if exists "Admins read enquiries" on public.enquiries;
create policy "Admins read enquiries" on public.enquiries
for select to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Dealers read enquiries for own cars" on public.enquiries;
create policy "Dealers read enquiries for own cars" on public.enquiries
for select to authenticated using (
  exists (
    select 1 from public.vehicles v
    join public.dealers d on d.id = v.dealer_id
    where v.id = vehicle_id and d.user_id = auth.uid()
  )
);

-- Public vehicle photos. Uploads are restricted to a folder named with the user's auth ID.
insert into storage.buckets (id, name, public)
values ('vehicle-photos', 'vehicle-photos', true)
on conflict (id) do nothing;
drop policy if exists "Public can view vehicle photos" on storage.objects;
create policy "Public can view vehicle photos" on storage.objects
for select using (bucket_id = 'vehicle-photos');
drop policy if exists "Dealers upload own vehicle photos" on storage.objects;
create policy "Dealers upload own vehicle photos" on storage.objects
for insert to authenticated with check (
  bucket_id = 'vehicle-photos' and (storage.foldername(name))[1] = auth.uid()::text
);
