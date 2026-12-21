-- KETAM MOTORS: allow dealers to manage enquiries for their own vehicles
-- Buyer details remain visible only to admins and the owner of the related vehicle.
-- Restrict authenticated users to changing only the enquiry status column.
revoke update on table public.enquiries from authenticated;
grant update (status) on table public.enquiries to authenticated;

drop policy if exists "Dealers update enquiries for own cars" on public.enquiries;
create policy "Dealers update enquiries for own cars"
on public.enquiries
for update to authenticated
using (
  exists (
    select 1
    from public.vehicles v
    join public.dealers d on d.id = v.dealer_id
    where v.id = vehicle_id
      and d.user_id = auth.uid()
  )
)
with check (
  status in ('new', 'contacted', 'viewing_arranged', 'closed')
  and exists (
    select 1
    from public.vehicles v
    join public.dealers d on d.id = v.dealer_id
    where v.id = vehicle_id
      and d.user_id = auth.uid()
  )
);
