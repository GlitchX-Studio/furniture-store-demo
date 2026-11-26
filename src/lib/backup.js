import { supabase } from './supabase';

// Uploaded photos live in Supabase storage. Built-in /images/ photos are part of the site code (GitHub), so the file skips them.
const MARKER = '/storage/v1/object/public/products/';

const toDataUrl = (blob) =>
  new Promise((done, fail) => {
    const r = new FileReader();
    r.onload = () => done(r.result);
    r.onerror = () => fail(r.error);
    r.readAsDataURL(blob);
  });

/** Everything needed to rebuild the shop: categories, products and their uploaded photos. */
export async function makeBackup() {
  // shortcut: Supabase returns at most 1000 rows per read; page through with .range() before the shop nears 1000 products.
  const [cats, prods] = await Promise.all([supabase.from('categories').select('*'), supabase.from('products').select('*')]);
  if (cats.error || prods.error) throw cats.error ?? prods.error;
  const urls = new Set(
    [...prods.data.flatMap((r) => [...(r.data.images ?? []), r.data.thumbnail]), ...cats.data.map((r) => r.data.image)].filter((u) =>
      u?.includes(MARKER),
    ),
  );
  const photos = {};
  const missing = []; // links that were already broken, so the owner hears about them
  await Promise.all(
    [...urls].map(async (url) => {
      const res = await fetch(url).catch(() => null);
      if (res?.ok) photos[url.split(MARKER)[1]] = await toDataUrl(await res.blob());
      else missing.push(url);
    }),
  );
  return { date: new Date().toISOString(), categories: cats.data, products: prods.data, photos, missing };
}

/** Open a chosen file; throws a plain-English error if it isn't a backup from makeBackup. */
export async function readBackup(file) {
  const b = await file.text().then(JSON.parse).catch(() => null);
  const ok =
    typeof b?.date === 'string' &&
    b.photos &&
    typeof b.photos === 'object' &&
    Array.isArray(b.categories) &&
    b.categories.every((r) => typeof r.slug === 'string' && typeof r.data?.name === 'string') &&
    Array.isArray(b.products) &&
    b.products.every((r) => typeof r.id === 'string' && typeof r.category === 'string' && typeof r.data?.name === 'string');
  if (!ok) throw new Error('This is not a backup file from this website.');
  return b;
}

/** Put a backup back: categories and products first (one write each), then any photos that are gone.
 *  Never deletes anything, so running it twice is safe. Returns failed photo count and products not in the backup. */
export async function restoreBackup(b, onProgress) {
  const write = async (table, rows, key) => {
    const { data, error } = await supabase.from(table).upsert(rows).select(key);
    // 42501 = the admin-only rules said no, which means the 10-minute login ran out.
    if (error || data.length < rows.length) throw new Error(error && error.code !== '42501' ? error.message : 'Please log in again, then restore.');
  };
  await write('categories', b.categories, 'slug');
  await write('products', b.products, 'id');

  // A photo that is still there answers 409 "already exists", which is fine.
  // shortcut: a photo replaced under the same name is kept; overwriting needs a storage "select" rule for admins (upsert).
  // shortcut: links keep the project address they were saved with; if the Supabase project is ever re-created, rewrite them once with SQL.
  const paths = Object.keys(b.photos);
  let failed = 0;
  for (const [i, path] of paths.entries()) {
    onProgress(`Putting back photos: ${i + 1} of ${paths.length}…`);
    try {
      const blob = await (await fetch(b.photos[path])).blob();
      const { error } = await supabase.storage.from('products').upload(path, blob, { contentType: blob.type });
      if (error && String(error.statusCode) !== '409') throw error;
    } catch {
      failed++;
    }
  }

  const ids = new Set(b.products.map((p) => p.id));
  const { data: now } = await supabase.from('products').select('id, data');
  return { failed, extra: (now ?? []).filter((r) => !ids.has(r.id)).map((r) => r.data.name) };
}
