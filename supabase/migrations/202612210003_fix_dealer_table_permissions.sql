-- KETAM MOTORS: restore least-privilege table grants while preserving RLS.
-- The dealer-verification trigger remains the final guard against self-verification.

-- Dealer portal and admin dashboard need table privileges in addition to RLS policies.
grant select, insert, update on table public.dealers to authenticated;
grant select, insert, update on table public.vehicles to authenticated;
grant select on table public.vehicles to anon;
grant insert on table public.enquiries to anon, authenticated;
grant select on table public.enquiries to authenticated;

-- The public vehicle SELECT policy checks whether its dealer is verified.
-- Use a narrowly scoped SECURITY DEFINER helper so anon does not need direct
-- SELECT access to private dealer contact details.
create or replace function public.is_verified_dealer(p_dealer_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dealers d
    where d.id = p_dealer_id
      and d.verification_status = 'verified'
  );
$$;

revoke all on function public.is_verified_dealer(uuid) from public;
grant execute on function public.is_verified_dealer(uuid) to anon, authenticated;

drop policy if exists "Public can view approved vehicles" on public.vehicles;
create policy "Public can view approved vehicles" on public.vehicles
for select to anon, authenticated
using (status = 'active' and public.is_verified_dealer(dealer_id));

-- Re-assert dealer-owned access policies. Table grants do not bypass these.
drop policy if exists "Dealers can view own profile" on public.dealers;
create policy "Dealers can view own profile" on public.dealers
for select to authenticated using (user_id = auth.uid());

drop policy if exists "Dealers can register" on public.dealers;
create policy "Dealers can register" on public.dealers
for insert to authenticated
with check (user_id = auth.uid() and verification_status = 'pending');

drop policy if exists "Dealers can update own profile" on public.dealers;
create policy "Dealers can update own profile" on public.dealers
for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Keep the status-protection trigger active (migration 002).
