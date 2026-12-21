-- KETAM MOTORS: restrict buyer personal information to administrators
-- Dealers receive only a safe summary through the RPC below.

-- Remove the row-level policy that previously let dealers read full enquiry rows.
drop policy if exists "Dealers read enquiries for own cars" on public.enquiries;

-- Keep table SELECT for authenticated users, but RLS now permits only admins.
-- The existing "Admins read enquiries" policy remains the sole SELECT policy.
grant select on table public.enquiries to authenticated;

-- Dealers may change only the status of enquiries linked to their own vehicles.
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
    where v.id = vehicle_id and d.user_id = auth.uid()
  )
)
with check (
  status in ('new', 'contacted', 'viewing_arranged', 'closed')
  and exists (
    select 1
    from public.vehicles v
    join public.dealers d on d.id = v.dealer_id
    where v.id = vehicle_id and d.user_id = auth.uid()
  )
);

-- A SECURITY DEFINER function returns only fields dealers need.
-- Buyer name, phone, email and free-text message are never returned.
create or replace function public.dealer_enquiry_summaries()
returns table (
  enquiry_id uuid,
  enquiry_ref text,
  vehicle_id uuid,
  vehicle_make text,
  vehicle_model text,
  vehicle_year integer,
  preferred_viewing_at timestamptz,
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
