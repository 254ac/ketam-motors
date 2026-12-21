-- KETAM MOTORS: buyer enquiry permissions and admin workflow
grant insert on table public.enquiries to anon, authenticated;
grant select, update on table public.enquiries to authenticated;

drop policy if exists "Admins update enquiries" on public.enquiries;
create policy "Admins update enquiries" on public.enquiries
for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
