-- Run once in Supabase → SQL Editor (after 005).
-- Supabase itself now accepts only photos (JPEG, PNG, WebP) in the products bucket, not just the admin page.
-- No size limit here: the admin page shrinks big photos, and the free plan already caps files at 50 MB.
update storage.buckets set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'] where id = 'products'
returning id, allowed_mime_types;
