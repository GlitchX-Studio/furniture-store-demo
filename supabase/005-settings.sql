-- Run once in Supabase → SQL Editor. Stores admin settings such as the backup email (admins only; private).
create table settings (key text primary key, value text not null);
alter table settings enable row level security;
create policy "admins read settings" on settings for select using (is_admin());
create policy "admins add settings" on settings for insert with check (is_admin());
create policy "admins edit settings" on settings for update using (is_admin()) with check (is_admin());
