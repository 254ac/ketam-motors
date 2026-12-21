-- KETAM MOTORS: immutable payment history for commission records
create table if not exists public.commission_payments (
  id uuid primary key default gen_random_uuid(),
  commission_id uuid not null references public.commission_records(id) on delete restrict,
  amount_kes bigint not null check (amount_kes > 0),
  payment_method text not null,
  payment_reference text,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists commission_payments_commission_idx on public.commission_payments(commission_id, paid_at desc);
alter table public.commission_payments enable row level security;
revoke all on public.commission_payments from anon, authenticated;
grant select, insert on public.commission_payments to authenticated;
drop policy if exists "Admins manage commission payments" on public.commission_payments;
create policy "Admins manage commission payments" on public.commission_payments
for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
