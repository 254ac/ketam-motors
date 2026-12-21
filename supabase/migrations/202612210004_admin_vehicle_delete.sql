-- KETAM MOTORS: allow admin-only permanent deletion of vehicle listings.
-- The existing "Admins manage vehicles" RLS policy still restricts row deletion
-- to authenticated users with the trusted app_metadata role of admin.
grant delete on table public.vehicles to authenticated;
