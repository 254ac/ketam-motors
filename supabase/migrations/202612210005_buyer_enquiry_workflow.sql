-- KETAM MOTORS: buyer enquiry permissions and admin workflow
grant insert on table public.enquiries to anon, authenticated;
grant select, update on table public.enquiries to authenticated;

-- Only accept enquiries for a currently public, approved vehicle.
drop policy if exists "Anyone can submit enquiries" on public.enquiries;
create policy "Anyone can submit enquiries" on public.enquiries
for insert to anon, authenticated
with check (
  vehicle_id is not null and exists (
    select 1 from public.vehicles v
    where v.id = vehicle_id
      and v.status = 'active'
      and public.is_verified_dealer(v.dealer_id)
  )
);

drop policy if exists "Admins update enquiries" on public.enquiries;
create policy "Admins update enquiries" on public.enquiries
for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
