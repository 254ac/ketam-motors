-- KETAM MOTORS: private dealer agreement register
create table if not exists public.dealer_agreements (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  agreement_ref text not null unique,
  status text not null default 'sent' check (status in ('draft','sent','accepted','expired','terminated')),
  commission_type text not null default 'fixed' check (commission_type in ('fixed','percentage')),
  commission_value numeric(12,2) not null check (commission_value > 0),
  start_date date not null default current_date,
  end_date date,
  non_circumvention_accepted boolean not null default false,
  signed_by text,
  accepted_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dealer_agreements_dates_check check (end_date is null or end_date >= start_date),
  constraint dealer_agreements_acceptance_check check (
    status <> 'accepted' or (non_circumvention_accepted = true and signed_by is not null and accepted_at is not null)
  )
);
create index if not exists dealer_agreements_dealer_idx on public.dealer_agreements(dealer_id, created_at desc);
alter table public.dealer_agreements enable row level security;
revoke all on public.dealer_agreements from anon, authenticated;
grant select, insert, update on public.dealer_agreements to authenticated;
drop policy if exists "Admins manage dealer agreements" on public.dealer_agreements;
create policy "Admins manage dealer agreements" on public.dealer_agreements for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
notify pgrst, 'reload schema';
