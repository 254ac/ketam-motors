-- KETAM MOTORS: admin-only commission and dealer performance ledger
create table if not exists public.commission_records (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  sale_date date not null default current_date,
  sale_price_kes bigint not null check (sale_price_kes >= 0),
  commission_type text not null default 'fixed' check (commission_type in ('fixed','percentage')),
  commission_rate numeric(8,2) not null default 20000 check (commission_rate >= 0),
  commission_amount_kes bigint not null check (commission_amount_kes >= 0),
  amount_paid_kes bigint not null default 0 check (amount_paid_kes >= 0 and amount_paid_kes <= commission_amount_kes),
  payment_method text,
  payment_reference text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint commission_enquiry_unique unique (enquiry_id)
);
create index if not exists commission_records_dealer_idx on public.commission_records(dealer_id, sale_date desc);
create index if not exists commission_records_vehicle_idx on public.commission_records(vehicle_id);
alter table public.commission_records enable row level security;
revoke all on public.commission_records from anon, authenticated;
grant select, insert, update, delete on public.commission_records to authenticated;
drop policy if exists "Admins manage commission records" on public.commission_records;
create policy "Admins manage commission records" on public.commission_records
for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop trigger if exists commission_records_updated_at on public.commission_records;
create trigger commission_records_updated_at before update on public.commission_records
for each row execute function public.set_updated_at();

-- A commission must belong to the dealer who listed the vehicle. If an enquiry
-- is linked, it must be for that same vehicle. The admin confirms attribution.
create or replace function public.validate_commission_record()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.vehicles v
    where v.id = new.vehicle_id and v.dealer_id = new.dealer_id
  ) then
    raise exception 'Selected vehicle does not belong to this dealer.';
  end if;
  if new.enquiry_id is not null and not exists (
    select 1 from public.enquiries e
    where e.id = new.enquiry_id and e.vehicle_id = new.vehicle_id
  ) then
    raise exception 'Selected enquiry does not match this vehicle.';
  end if;
  return new;
end;
$$;
drop trigger if exists validate_commission_record on public.commission_records;
create trigger validate_commission_record before insert or update on public.commission_records
for each row execute function public.validate_commission_record();
