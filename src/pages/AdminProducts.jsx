import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Images,
  LayoutGrid,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wrench,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import Modal from '../components/Modal';
import CodeBoxes from '../components/CodeBoxes';
import { CATEGORIES, COLOR_SWATCHES } from '../data/categories';
import { BED_ADDONS, SHOW_EXTRAS, formatPKR, getPricingMode, priceOptions } from '../utils/helpers';

const MAX_BYTES = 800 * 1024;
const MAX_WIDTH = 2000;

/** Shrink only big photos (over 800 KB or 2000 px wide); small ones upload untouched. */
async function shrinkIfBig(file) {
  const img = await createImageBitmap(file);
  if (file.size <= MAX_BYTES && img.width <= MAX_WIDTH) return file;
  const scale = Math.min(1, MAX_WIDTH / img.width);
  const canvas = new OffscreenCanvas(Math.round(img.width * scale), Math.round(img.height * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.85 });
}

/** Upload a photo to Supabase storage and return its public link. */
async function upload(file, productId) {
  const blob = await shrinkIfBig(file);
  const path = `${productId}/${crypto.randomUUID()}.${blob.type.split('/')[1]}`;
  const bucket = supabase.storage.from('products');
  const { error } = await bucket.upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

// Drop rows with no name and make prices numbers.
const clean = (list = []) => list.filter((x) => x.label.trim()).map((x) => ({ ...x, price: Number(x.price) || 0 }));

/** Admin area plus a small "Saved ✓" pop-up that hides itself. */
export default function AdminProducts() {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <>
      <Catalogue notify={(text) => setToast({ text, key: Date.now() })} />
      <div className="admin-toast-wrap" aria-live="polite">
        {toast && (
          <div key={toast.key} className="admin-toast">
            <CheckCircle2 size={18} aria-hidden="true" /> {toast.text}
          </div>
        )}
      </div>
    </>
  );
}

/** Admin home: pick a category → pick a product → edit it. */
function Catalogue({ notify }) {
  const [products, setProducts] = useState(null);
  // Screens live in the address bar (?cat=beds&edit=bed-1) so the browser Back button stays inside admin.
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [cats, setCats] = useState(CATEGORIES);
  const cat = cats.find((c) => c.slug === params.get('cat'));
  const editing = products?.find((p) => p.id === params.get('edit'));
  const setCat = (c) => setParams(c ? { cat: c.slug } : {});
  const setEditing = (p) => setParams({ cat: p.category, edit: p.id });
  // Close the editor like pressing Back; if it was opened directly, just show the list.
  const closeEditor = () => (load(), history.state?.idx > 0 ? navigate(-1) : setCat(cat));

  const [lastSaved, setLastSaved] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [q, setQ] = useState('');
  const load = () => {
    supabase
      .from('categories')
      .select('data')
      .order('position')
      .then(({ data }) => data?.length && setCats(data.map((r) => r.data)));
    return supabase.from('products').select('data, updated_at').order('id').then(({ data }) => {
      const rows = data ?? [];
      setProducts(rows.map((r) => r.data));
      setLastSaved(rows.map((r) => r.updated_at).sort().at(-1));
    });
  };
  useEffect(() => void load(), []);

  if (!products) return <p className="muted">Loading products…</p>;
  const shared = { cats, onDone: closeEditor, notify };
  if (editing) return <Editor key={editing.id} product={editing} {...shared} />;
  if (params.get('new')) return <Editor key="new" isNew product={{ category: '' }} {...shared} />;
  if (params.get('newcat')) return <CategoryEditor key="newcat" {...shared} />;
  if (params.get('editcat') && cat) return <CategoryEditor key={cat.slug} category={cat} {...shared} />

  const cards = (list) => (
    <div className="admin-grid">
      {list.map((p, i) => (
        <ProductTile key={p.id} p={p} i={i} onEdit={() => setEditing(p)} onDelete={() => setDeleting(p)} />
      ))}
      {deleting && (
        <DeleteDialog
          product={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => (notify(`${deleting.name} deleted`), setDeleting(null), load())}
        />
      )}
    </div>
  );

  if (!cat) {
    const hour = new Date().getHours();
    const found = q.trim() && products.filter((p) => `${p.name} ${p.subtype}`.toLowerCase().includes(q.trim().toLowerCase()));
    const stats = [
      [Package, products.length, 'Products'],
      [Images, products.reduce((n, p) => n + (p.images?.length ?? 0), 0), 'Photos'],
      [LayoutGrid, new Set(products.map((p) => p.category)).size, 'Active categories'],
      [Clock, lastSaved ? new Date(lastSaved).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' }) : '—', 'Last change'],
    ];
    return (
      <>
        <section className="admin-hero">
          <p>{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'} 👋</p>
          <h1>Your showroom at a glance</h1>
          <div className="admin-stats">
            {stats.map(([Icon, value, label]) => (
              <div key={label} className="admin-stat">
                <Icon size={20} aria-hidden="true" />
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        <Attention products={products} onFix={setEditing} />

        <label className="admin-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Search any product by name…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>

        {found ? (
          found.length ? cards(found) : <p className="admin-empty">No product matches “{q}”.</p>
        ) : (
          <>
            <h2 className="admin-section-title">Categories</h2>
            <div className="admin-grid admin-cats">
              {cats.map((c, i) => (
                <button key={c.slug} className="admin-cat" style={{ '--i': i }} onClick={() => setCat(c)}>
                  <img src={c.image} alt="" />
                  <span className="admin-cat-count">{products.filter((p) => p.category === c.slug).length}</span>
                  <span className="admin-cat-text">
                    <strong>{c.name}</strong>
                    <span>
                      Manage <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </span>
                </button>
              ))}
              <button className="admin-add admin-cat-new" style={{ '--i': cats.length }} onClick={() => setParams({ newcat: 1 })}>
                <Plus size={22} aria-hidden="true" /> New category
              </button>
            </div>
          </>
        )}
      </>
    );
  }

  const list = products.filter((p) => p.category === cat.slug);
  return (
    <>
      <div className="admin-head">
        <button className="btn btn-ghost btn-sm" onClick={() => setCat(null)}>
          <ArrowLeft size={16} aria-hidden="true" /> Categories
        </button>
        <h1>{cat.name}</h1>
        <p className="muted">
          {list.length} products · Types: {cat.subtypes.join(', ')}
        </p>
        <div className="btn-row">
          <button className="btn btn-ghost btn-sm" onClick={() => setParams({ cat: cat.slug, editcat: 1 })}>
            <Pencil size={16} aria-hidden="true" /> Edit category &amp; types
          </button>
        </div>
      </div>
      {list.length ? cards(list) : <p className="admin-empty">No products in this category yet.</p>}
    </>
  );
}

/** Products that need work: no crowned thumbnail, under 3 photos, or no price. */
function Attention({ products, onFix }) {
  const issues = products
    .map((p) => ({
      p,
      list: [
        !p.thumbnail && 'No thumbnail 👑',
        (p.images?.length ?? 0) < 3 && `Only ${p.images?.length ?? 0} photos`,
        !Number(p.basePrice) && 'No price',
      ].filter(Boolean),
    }))
    .filter((x) => x.list.length);

  if (!issues.length) return <p className="admin-ok">✓ All products look good: thumbnails, photos and prices are set.</p>;
  return (
    <section className="panel admin-attention">
      <h2 className="panel-title">
        <span className="admin-attention-title">
          <AlertTriangle size={18} aria-hidden="true" /> Needs attention
        </span>
        <span>{issues.length}</span>
      </h2>
      {issues.map(({ p, list }) => (
        <div key={p.id} className="admin-attention-row">
          <strong>{p.name}</strong>
          <span className="chip-row">
            {list.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={() => onFix(p)}>
            <Wrench size={16} aria-hidden="true" /> Fix
          </button>
        </div>
      ))}
    </section>
  );
}

/** Product card: photo with price tag, name, type and Edit button. */
function ProductTile({ p, i, onEdit, onDelete }) {
  return (
    <article className="admin-card-item" style={{ '--i': i }}>
      <div className="admin-card-media">
        <img src={p.thumbnail || p.images?.[0]} alt="" />
        <span className="admin-price-tag">{formatPKR(p.basePrice)}</span>
        {p.featured && <span className="admin-badge">★ Featured</span>}
      </div>
      <div>
        <strong>{p.name}</strong>
        <span className="muted">
          {p.subtype} · {p.images?.length ?? 0} photos
        </span>
      </div>
      <div className="admin-card-actions">
        <button className="btn btn-primary btn-sm" onClick={onEdit}>
          <Pencil size={16} aria-hidden="true" /> Edit
        </button>
        <button className="icon-btn" aria-label={`Delete ${p.name}`} onClick={onDelete}>
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

/** Delete in three steps: are you sure → authenticator code → delete it / let it stay. */
function DeleteDialog({ product, onClose, onDeleted }) {
  const [step, setStep] = useState('ask');
  const [msg, setMsg] = useState('');

  const checkCode = async (e) => {
    e.preventDefault();
    setMsg('');
    const { data } = await supabase.auth.mfa.listFactors();
    if (!data?.totp.length) return setMsg('Codes only work after a real login. Log out, then log in with your password.');
    const code = new FormData(e.target).get('code');
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: data.totp[0].id, code });
    error ? setMsg('That code is wrong or expired. Try the new one in your app.') : setStep('final');
  };

  const remove = async () => {
    setMsg('Deleting…');
    // Remove this product's uploaded photos (built-in /images/ photos are part of the site code).
    const marker = '/storage/v1/object/public/products/';
    const paths = (product.images ?? []).filter((u) => u.includes(marker)).map((u) => u.split(marker)[1]);
    if (paths.length) await supabase.storage.from('products').remove(paths);
    const { data, error } = await supabase.from('products').delete().eq('id', product.id).select('id');
    if (error || !data.length) return setMsg(error?.message ?? 'Not deleted. Please enter a fresh code and try again.');
    onDeleted();
  };

  return (
    <Modal open onClose={onClose} title={`Delete ${product.name}?`} labelledBy="delete-title">
      {step === 'ask' && (
        <div className="admin-dialog">
          <p>This removes the product and its uploaded photos from the website. It can’t be undone.</p>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-danger" onClick={() => setStep('code')}>Continue</button>
          </div>
        </div>
      )}
      {step === 'code' && (
        <form className="admin-dialog form" onSubmit={checkCode}>
          <div className="field">
            <label htmlFor="delete-code">6-digit code from your authenticator app</label>
            <CodeBoxes id="delete-code" name="code" onDone={(_, input) => input.form.requestSubmit()} />
          </div>
          <div className="btn-row">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary">Verify</button>
          </div>
        </form>
      )}
      {step === 'final' && (
        <div className="admin-dialog">
          <p>Code accepted. Last check: delete <strong>{product.name}</strong> for good?</p>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={onClose}>Let it stay</button>
            <button className="btn btn-danger" onClick={remove}>Delete it</button>
          </div>
        </div>
      )}
      {msg && <p className="field-error" role="alert">{msg}</p>}
    </Modal>
  );
}

/** Add or edit a product: details, price, photos (crown = thumbnail), extras and bed add-ons. */
function Editor({ product, isNew, cats, onDone, notify }) {
  const typesOf = (slug) => cats.find((c) => c.slug === slug)?.subtypes ?? [];
  const [p, setP] = useState(() => ({
    // A new product gets its id now, so photos can upload before the first save.
    id: `product-${Date.now().toString(36)}`,
    name: '',
    subtype: '',
    basePrice: 0,
    thumbnail: '',
    availableColors: [],
    ...product,
    images: product.images ?? [],
    extras: product.extras ?? [],
  }));
  const [msg, setMsg] = useState('');
  const [deleting, setDeleting] = useState(false);
  const set = (key, value) => setP((x) => ({ ...x, [key]: value }));
  // Every product has its own add-ons; beds start from the usual bed list.
  // Saved as `bedAddons` for every category so beds saved earlier keep theirs.
  const addons = p.bedAddons ?? (p.category === 'beds' ? BED_ADDONS : []);
  // Sofas are priced per seater and dining tables per size; other products have one price.
  const options = priceOptions(p);
  const toggleColor = (c) =>
    set('availableColors', p.availableColors.includes(c) ? p.availableColors.filter((x) => x !== c) : [...p.availableColors, c]);

  const addPhotos = async (files) => {
    setMsg('Uploading photos…');
    try {
      const urls = await Promise.all([...files].map((f) => upload(f, p.id)));
      setP((x) => ({ ...x, images: [...x.images, ...urls] }));
      setMsg('');
      notify(`${urls.length} photo${urls.length > 1 ? 's' : ''} uploaded. Click Save to keep them.`);
    } catch (e) {
      setMsg(`Upload failed: ${e.message}`);
    }
  };

  // shortcut: removed or cancelled photos stay in storage; clean up when storage gets near 1 GB.
  const removePhoto = (url) =>
    setP((x) => ({ ...x, images: x.images.filter((i) => i !== url), thumbnail: x.thumbnail === url ? '' : x.thumbnail }));

  const save = async () => {
    if (!p.name.trim()) return setMsg('Please type a product name.');
    if (!p.category || !typesOf(p.category).includes(p.subtype)) return setMsg('Please choose a category and a type.');
    const prices = Object.fromEntries(options.map((o) => [o.id, Number(p.prices?.[o.id] ?? o.price) || 0]));
    const sizes = Object.values(prices); // sofa seaters or dining sizes, in order; empty for other products
    if (sizes.some((v) => v <= 0)) return setMsg('Please type a price in every price box.');
    setMsg('Saving…');
    const data = {
      ...p,
      name: p.name.trim(),
      // Sofas: the full-set price; dining tables: the smallest size. The price tag and "No price" check read basePrice.
      basePrice: getPricingMode(p) === 'sofa' ? sizes.reduce((a, b) => a + b, 0) : sizes[0] ?? (Number(p.basePrice) || 0),
      prices,
      extras: clean(p.extras),
      bedAddons: clean(addons),
    };
    const { data: saved, error } = await supabase
      .from('products')
      .upsert({ id: p.id, category: p.category, data, updated_at: new Date().toISOString() })
      .select('id');
    if (error || !saved.length) return setMsg(error?.message ?? 'Not saved. Please log in again.');
    notify(`${data.name} ${isNew ? 'added' : 'saved'}`);
    onDone();
  };

  // A removed category or type shows "Select …" instead of the first option, so Save asks for a new one.
  const types = typesOf(p.category);
  return (
    <div className="admin-editor">
      <div className="admin-head">
        <button className="btn btn-ghost btn-sm" onClick={onDone}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <h1>{isNew ? 'New product' : p.name}</h1>
        <p className="muted">{isNew ? 'Fill in the details, add photos, then Save.' : p.subtype}</p>
      </div>

      <section className="panel admin-details">
        <h2 className="panel-title">Details</h2>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" value={p.name} placeholder="e.g. Bed-4" onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={cats.some((c) => c.slug === p.category) ? p.category : ''}
            onChange={(e) => setP((x) => ({ ...x, category: e.target.value, subtype: '' }))}
          >
            <option value="" disabled>Select category</option>
            {cats.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="type">Type</label>
          <select id="type" value={types.includes(p.subtype) ? p.subtype : ''} disabled={!p.category} onChange={(e) => set('subtype', e.target.value)}>
            <option value="" disabled>Select type</option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <fieldset className="field">
          <legend>Colours</legend>
          <div className="chip-row">
            {Object.entries(COLOR_SWATCHES).map(([name, hex]) => (
              <button
                key={name}
                type="button"
                className={`chip ${p.availableColors.includes(name) ? 'active' : ''}`}
                aria-pressed={p.availableColors.includes(name)}
                onClick={() => toggleColor(name)}
              >
                <span className="admin-swatch" style={{ background: hex }} /> {name}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="panel">
        {options.length ? (
          <>
            <h2 className="panel-title">Prices (PKR)</h2>
            {options.map((o) => (
              <div key={o.id} className="admin-row">
                <label htmlFor={`price-${o.id}`}>{o.label}</label>
                <input
                  id={`price-${o.id}`}
                  type="number"
                  min="0"
                  value={p.prices?.[o.id] ?? o.price}
                  onChange={(e) => set('prices', { ...p.prices, [o.id]: e.target.value })}
                />
              </div>
            ))}
          </>
        ) : (
          <>
            <h2 className="panel-title">
              <label htmlFor="price">Price (PKR)</label> <Pencil size={16} aria-hidden="true" />
            </h2>
            <input id="price" className="admin-price-input" type="number" min="0" value={p.basePrice} onChange={(e) => set('basePrice', e.target.value)} />
          </>
        )}
      </section>

      <section className="panel">
      <h2 className="panel-title">Photos <span>{p.images.length}</span></h2>
      <p className="muted">Tap the crown to choose the thumbnail.</p>
      <div className="admin-grid admin-photos">
        {p.images.map((url) => (
          <div key={url} className="admin-photo">
            <img src={url} alt="" />
            <button
              className={`icon-btn ${p.thumbnail === url ? 'crowned' : ''}`}
              aria-label="Use as thumbnail"
              aria-pressed={p.thumbnail === url}
              onClick={() => set('thumbnail', p.thumbnail === url ? '' : url)}
            >
              <Crown size={18} aria-hidden="true" />
            </button>
            <button className="icon-btn" aria-label="Remove photo" onClick={() => removePhoto(url)}>
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </div>
        ))}
        <label className="admin-add">
          <Plus size={22} aria-hidden="true" /> Add photos
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
        </label>
      </div>
      </section>

      {SHOW_EXTRAS && <ItemList title="Extras" items={p.extras} onChange={(v) => set('extras', v)} />}
      <ItemList title="Add-ons" items={addons} onChange={(v) => set('bedAddons', v)} />

      <div className="admin-savebar">
        {!isNew && (
          <button className="btn btn-ghost admin-delete-btn" onClick={() => setDeleting(true)}>
            <Trash2 size={16} aria-hidden="true" /> Delete product
          </button>
        )}
        {msg && <p className="field-error" role="status">{msg}</p>}
        <button className="btn btn-ghost" onClick={onDone}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>Save changes</button>
      </div>
      {deleting && (
        <DeleteDialog product={p} onClose={() => setDeleting(false)} onDeleted={() => (notify(`${p.name} deleted`), onDone())} />
      )}
    </div>
  );
}

/** Add a category, or edit one: name, cover photo, wording and its list of types. */
function CategoryEditor({ category, cats, onDone, notify }) {
  const isNew = !category;
  const [c, setC] = useState(() => category ?? { name: '', tagline: '', description: '', image: '', mood: '', subtypes: [] });
  const [type, setType] = useState('');
  const [msg, setMsg] = useState('');
  const set = (key, value) => setC((x) => ({ ...x, [key]: value }));

  const addType = () => {
    const t = type.trim();
    if (t && !c.subtypes.includes(t)) set('subtypes', [...c.subtypes, t]);
    setType('');
  };
  const setPhoto = async (file) => {
    setMsg('Uploading photo…');
    try {
      set('image', await upload(file, 'categories'));
      setMsg('');
    } catch (e) {
      setMsg(`Upload failed: ${e.message}`);
    }
  };

  const save = async () => {
    const name = c.name.trim();
    const slug = isNew ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : c.slug;
    if (!slug) return setMsg('Please type a category name in English letters.');
    if (isNew && cats.some((x) => x.slug === slug)) return setMsg('A category with this name already exists.');
    if (!c.image) return setMsg('Please add a cover photo.');
    if (!c.subtypes.length) return setMsg('Please add at least one type.');
    setMsg('Saving…');
    const row = { slug, data: { ...c, name, slug }, ...(isNew && { position: cats.length }) };
    const { data, error } = await supabase.from('categories').upsert(row).select('slug');
    if (error || !data.length) return setMsg(error?.message ?? 'Not saved. Please log in again.');
    notify(`${name} ${isNew ? 'added' : 'saved'}`);
    onDone();
  };

  return (
    <div className="admin-editor">
      <div className="admin-head">
        <button className="btn btn-ghost btn-sm" onClick={onDone}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </button>
        <h1>{isNew ? 'New category' : `Edit ${c.name}`}</h1>
        <p className="muted">Customers see this on the menu, the home page and the category page.</p>
      </div>

      <section className="panel admin-details">
        <h2 className="panel-title">Details</h2>
        <div className="field">
          <label htmlFor="cat-name">Name</label>
          <input id="cat-name" value={c.name} placeholder="e.g. Wardrobes" onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cat-tagline">Short line (optional)</label>
          <input id="cat-tagline" value={c.tagline} placeholder="e.g. Storage made beautiful" onChange={(e) => set('tagline', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cat-desc">Description (optional)</label>
          <textarea id="cat-desc" value={c.description} onChange={(e) => set('description', e.target.value)} />
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Cover photo</h2>
        <div className="admin-grid admin-photos">
          {c.image && (
            <div className="admin-photo">
              <img src={c.image} alt="" />
              <button className="icon-btn" aria-label="Remove cover photo" onClick={() => set('image', '')}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          )}
          <label className="admin-add">
            <Plus size={22} aria-hidden="true" /> {c.image ? 'Change photo' : 'Add photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files[0] && setPhoto(e.target.files[0])} />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title">
          Types <span>{c.subtypes.length}</span>
        </h2>
        <div className="chip-row">
          {c.subtypes.map((t) => (
            <span key={t} className="chip admin-type">
              {t}
              <button aria-label={`Remove ${t}`} onClick={() => set('subtypes', c.subtypes.filter((x) => x !== t))}>
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="admin-row admin-type-add">
          <input
            aria-label="New type name"
            value={type}
            placeholder="e.g. 3-Door Wardrobe"
            onChange={(e) => setType(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addType()}
          />
          <button className="btn btn-ghost btn-sm" onClick={addType}>
            <Plus size={16} aria-hidden="true" /> Add type
          </button>
        </div>
      </section>

      <div className="admin-savebar">
        {msg && <p className="field-error" role="status">{msg}</p>}
        <button className="btn btn-ghost" onClick={onDone}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>{isNew ? 'Add category' : 'Save changes'}</button>
      </div>
    </div>
  );
}

/** Editable list of { id, label, price } rows with a dustbin on each. */
function ItemList({ title, items, onChange }) {
  const update = (i, key, value) => onChange(items.map((x, j) => (j === i ? { ...x, [key]: value } : x)));
  return (
    <section className="panel">
      <h2 className="panel-title">{title} <span>{items.length}</span></h2>
      {items.map((x, i) => (
        <div key={x.id} className="admin-row">
          <input aria-label={`${title} name`} value={x.label} placeholder="Name" onChange={(e) => update(i, 'label', e.target.value)} />
          <input aria-label={`${title} price`} type="number" min="0" value={x.price} onChange={(e) => update(i, 'price', e.target.value)} />
          <button className="icon-btn" aria-label={`Delete ${x.label}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
      <button className="btn btn-ghost btn-sm" onClick={() => onChange([...items, { id: crypto.randomUUID().slice(0, 8), label: '', price: 0 }])}>
        <Plus size={16} aria-hidden="true" /> Add {title.toLowerCase()}
      </button>
    </section>
  );
}
