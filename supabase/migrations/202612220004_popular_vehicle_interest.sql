-- Public-safe popularity signal: exposes vehicle IDs and enquiry totals only.
-- Buyer names, phone numbers, email addresses and messages remain protected by RLS.
create or replace function public.popular_vehicle_enquiry_counts()
returns table (vehicle_id uuid, enquiry_count bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select e.vehicle_id, count(*)::bigint as enquiry_count
  from public.enquiries e
  join public.vehicles v on v.id = e.vehicle_id
  join public.dealers d on d.id = v.dealer_id
  where e.vehicle_id is not null
    and v.status = 'active'
    and d.verification_status = 'verified'
    and e.status <> 'spam'
  group by e.vehicle_id
  having count(*) > 0
  order by count(*) desc, e.vehicle_id;
$$;

revoke all on function public.popular_vehicle_enquiry_counts() from public;
grant execute on function public.popular_vehicle_enquiry_counts() to anon, authenticated;
