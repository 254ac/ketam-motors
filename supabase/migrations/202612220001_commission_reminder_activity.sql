-- KETAM MOTORS: admin-only commission reminder activity log
create table if not exists public.commission_reminder_logs (
  id uuid primary key default gen_random_uuid(),
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  outstanding_kes bigint not null check (outstanding_kes >= 0),
  total_commission_kes bigint not null check (total_commission_kes >= 0),
  channel text not null default 'whatsapp',
  action text not null default 'draft_prepared',
  created_at timestamptz not null default now()
);
create index if not exists commission_reminder_logs_dealer_created_idx
  on public.commission_reminder_logs(dealer_id, created_at desc);
alter table public.commission_reminder_logs enable row level security;
revoke all on public.commission_reminder_logs from anon, authenticated;
grant select, insert on public.commission_reminder_logs to authenticated;
drop policy if exists "Admins manage commission reminder logs" on public.commission_reminder_logs;
create policy "Admins manage commission reminder logs" on public.commission_reminder_logs
for all to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
