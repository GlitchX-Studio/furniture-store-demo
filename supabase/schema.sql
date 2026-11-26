-- Run once in Supabase → SQL Editor. Then run seed.sql.

-- Who is an admin (add rows by hand after creating the user in Authentication).
create table admins (user_id uuid primary key references auth.users on delete cascade);

-- shortcut: whole product kept as JSON like products.json; split into columns if we need filters on price etc.
create table products (
  id text primary key,
  category text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index on products (category);

-- Admin = listed in admins AND passed the authenticator code this session.
create function is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select (auth.jwt() ->> 'aal') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid())
$$;

alter table admins enable row level security;
alter table products enable row level security;
create policy "admins see themselves" on admins for select using (user_id = auth.uid());
create policy "anyone reads products" on products for select using (true);
create policy "admins write products" on products for all using (is_admin()) with check (is_admin());
-- (002-delete-needs-fresh-code.sql replaces this line with a stricter rule for deleting.)

-- Photos: public to view, only admins can upload / delete.
insert into storage.buckets (id, name, public) values ('products', 'products', true);
create policy "admins upload photos" on storage.objects for insert with check (bucket_id = 'products' and is_admin());
create policy "admins change photos" on storage.objects for update using (bucket_id = 'products' and is_admin());
create policy "admins delete photos" on storage.objects for delete using (bucket_id = 'products' and is_admin());
