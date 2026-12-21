-- KETAM MOTORS: buyer viewing and inspection coordination
alter table public.enquiries
  add column if not exists inspection_requested boolean not null default false,
  add column if not exists confirmed_viewing_at timestamptz,
  add column if not exists inspection_status text not null default 'not_requested',
  add column if not exists inspection_outcome text,
  add column if not exists inspection_notes text;

alter table public.enquiries drop constraint if exists enquiries_inspection_status_check;
alter table public.enquiries add constraint enquiries_inspection_status_check
  check (inspection_status in ('not_requested','requested','scheduled','completed','declined'));

-- Keep the full appointment and inspection record admin-only.
-- Dealers receive only the non-identifying coordination summary through their existing RPC.
create or replace function public.dealer_enquiry_summaries()
returns table (
  enquiry_id uuid,
  enquiry_ref text,
  vehicle_id uuid,
  vehicle_make text,
  vehicle_model text,
  vehicle_year integer,
  preferred_viewing_at timestamptz,
  confirmed_viewing_at timestamptz,
  inspection_requested boolean,
  inspection_status text,
  status text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    e.id,
    upper(left(replace(e.id::text, '-', ''), 8)),
    e.vehicle_id,
    v.make,
    v.model,
    v.year,
    e.preferred_viewing_at,
    e.confirmed_viewing_at,
    e.inspection_requested,
    e.inspection_status,
    e.status,
    e.created_at
  from public.enquiries e
  join public.vehicles v on v.id = e.vehicle_id
  join public.dealers d on d.id = v.dealer_id
  where d.user_id = auth.uid()
  order by e.created_at desc;
$$;

revoke all on function public.dealer_enquiry_summaries() from public;
grant execute on function public.dealer_enquiry_summaries() to authenticated;
