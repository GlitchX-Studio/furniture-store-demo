-- Run once in Supabase → SQL Editor (after schema.sql).
-- Deleting a product needs an authenticator code entered in the last 5 minutes,
-- checked by the database itself, not only by the admin page.
drop policy "admins write products" on products;
create policy "admins add products" on products for insert with check (is_admin());
create policy "admins edit products" on products for update using (is_admin()) with check (is_admin());
create policy "admins delete products with fresh code" on products for delete using (
  is_admin() and exists (
    select 1 from jsonb_array_elements(auth.jwt() -> 'amr') a
    where a ->> 'method' = 'totp' and (a ->> 'timestamp')::bigint > extract(epoch from now()) - 300
  )
);
