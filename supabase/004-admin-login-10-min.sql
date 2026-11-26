-- Run once in Supabase → SQL Editor. Server-side 10-minute admin login:
-- admin rights end 10 minutes after the password was typed, even with a stolen login token.
create or replace function is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select (auth.jwt() ->> 'aal') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid())
     and exists (
       select 1 from jsonb_array_elements(auth.jwt() -> 'amr') a
       where a ->> 'method' = 'password' and (a ->> 'timestamp')::bigint > extract(epoch from now()) - 600
     )
$$;
