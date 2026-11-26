const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = import.meta.env;

/** Read a public table from Supabase; null if unreachable (callers fall back to built-in data). */
const read = (query) =>
  // `?.`: AbortSignal.timeout is missing before Safari 16 (old iPhones); there the read just has no time limit.
  fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key }, signal: AbortSignal.timeout?.(4000) })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);

// Both start at once when the site loads, so neither waits for the other.
export const liveCategories = read('categories?select=data&order=position');
// shortcut: loads every product at start-up; switch to per-category loading at a few hundred products.
// Sorted by id: without an order the database moves a product to the end each time it's edited.
export const liveProducts = read('products?select=data&order=id');
