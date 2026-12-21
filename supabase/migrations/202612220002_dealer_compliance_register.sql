-- KETAM MOTORS: private dealer and vehicle compliance register
create table if not exists public.compliance_checks (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  check_type text not null check (check_type in ('identity','business_registration','location_visit','vehicle_logbook','ownership_document','other')),
  status text not null default 'pending' check (status in ('pending','verified','rejected','expired')),
  document_label text,
  storage_path text,
  checked_at timestamptz,
  expires_at date,
  reviewer_notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint compliance_vehicle_belongs_to_dealer check (vehicle_id is null or exists (
    select 1 from public.vehicles v where v.id = vehicle_id and v.dealer_id = dealer_id
  ))
);

create index if not exists compliance_checks_dealer_idx
  on public.compliance_checks(dealer_id, created_at desc);
create index if not exists compliance_checks_vehicle_idx
  on public.compliance_checks(vehicle_id);

alter table public.compliance_checks enable row level security;
revoke all on public.compliance_checks from anon, authenticated;
grant select, insert, update, delete on public.compliance_checks to authenticated;

drop policy if exists "Admins manage compliance checks" on public.compliance_checks;
create policy "Admins manage compliance checks" on public.compliance_checks
for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop trigger if exists compliance_checks_updated_at on public.compliance_checks;
create trigger compliance_checks_updated_at before update on public.compliance_checks
for each row execute function public.set_updated_at();

-- Private bucket: document files are never publicly readable.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('compliance-documents', 'compliance-documents', false, 10485760,
  array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp'];

drop policy if exists "Admins manage private compliance documents" on storage.objects;
create policy "Admins manage private compliance documents" on storage.objects
for all to authenticated
using (bucket_id = 'compliance-documents' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check (bucket_id = 'compliance-documents' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

notify pgrst, 'reload schema';
