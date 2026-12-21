-- Secure dealer verification: dealers must never approve themselves.
create or replace function public.protect_dealer_verification_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    if tg_op = 'INSERT' then
      new.verification_status := 'pending';
    else
      new.verification_status := old.verification_status;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_dealer_verification_status on public.dealers;
create trigger protect_dealer_verification_status
before insert or update on public.dealers
for each row execute function public.protect_dealer_verification_status();

-- Replace broad dealer update access with an explicit set of editable profile fields.
revoke update on public.dealers from authenticated;
grant update (business_name, contact_name, phone, email, location, county, description)
on public.dealers to authenticated;

-- Ensure dealer self-registration always creates a pending profile.
drop policy if exists "Dealers can register" on public.dealers;
create policy "Dealers can register" on public.dealers
for insert to authenticated
with check (user_id = auth.uid() and verification_status = 'pending');
