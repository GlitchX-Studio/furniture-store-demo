-- Run once in Supabase → SQL Editor. Lets the admin panel add categories and types.
create table categories (
  slug text primary key,
  position int not null default 0,
  data jsonb not null
);
alter table categories enable row level security;
create policy "anyone reads categories" on categories for select using (true);
create policy "admins add categories" on categories for insert with check (is_admin());
create policy "admins edit categories" on categories for update using (is_admin()) with check (is_admin());

-- The 5 current categories.
insert into categories (slug, position, data) values
  ('beds', 0, '{"slug":"beds","name":"Beds","tagline":"Rest in handcrafted comfort","description":"Platform, panel and storage beds built from solid wood and premium boards — designed for peaceful nights and lasting strength.","image":"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&q=75&auto=format&fit=crop","mood":"mood-beds","subtypes":["Platform Bed","Panel Bed","Storage Bed"]}'::jsonb),
  ('sofas', 1, '{"slug":"sofas","name":"Sofas","tagline":"Living rooms made for gathering","description":"From space-saving sofa come beds to grand sectionals and graceful diwans — seating that welcomes family and guests in style.","image":"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&q=75&auto=format&fit=crop","mood":"mood-sofas","subtypes":["Sofa come Bed","Couch","Diwan","Sectional Sofa","Curved Sofa"]}'::jsonb),
  ('chairs', 2, '{"slug":"chairs","name":"Chairs","tagline":"Refined seating for every room","description":"Accent chairs, bar stools, counter chairs and classic ladder backs — crafted for comfort, posture and timeless good looks.","image":"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1000&q=75&auto=format&fit=crop","mood":"mood-chairs","subtypes":["Bedroom Chairs","Counter Chair","Bar Stool","Accent Chairs","Stool","Ladder Back Chair"]}'::jsonb),
  ('tables', 3, '{"slug":"tables","name":"Tables","tagline":"Architectural wood, everyday function","description":"Coffee, end and console tables with rich grain and solid joinery — beautiful, practical pieces for every room.","image":"https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=1000&q=75&auto=format&fit=crop","mood":"mood-tables","subtypes":["Coffee Table","End Table","Console Table"]}'::jsonb),
  ('dining-tables', 4, '{"slug":"dining-tables","name":"Dining Tables","tagline":"Where every family meal begins","description":"Solid Sheesham and Kail wood dining tables in 4-seater and 6-seater sizes — built to gather the whole family around.","image":"https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1000&q=75&auto=format&fit=crop","mood":"mood-dining","subtypes":["Dining Table"]}'::jsonb);

-- Fix Sofa-1's description: its dash "—" was pasted with the wrong text encoding and shows as "â€”".
update products
set data = jsonb_set(data, '{description}', to_jsonb(replace(data ->> 'description', chr(226) || chr(8364) || chr(8221), chr(8212))))
where id = 'sofa-1';
