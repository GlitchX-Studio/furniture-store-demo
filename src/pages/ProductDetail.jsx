import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Expand, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import ImageViewer from '../components/ImageViewer';
import Breadcrumbs from '../components/Breadcrumbs';
import SmartImage from '../components/SmartImage';
import ProductCard from '../components/ProductCard';
import { WhatsAppIcon } from '../components/Icons';
import { COLOR_SWATCHES, getCategory } from '../data/categories';
import {
  BED_ADDONS,
  DINING_VARIANTS,
  buildProductMessage,
  buildWhatsAppUrl,
  formatPKR,
  getPricingMode,
  getProductById,
  getProductsByCategory,
  priceOptions,
} from '../utils/helpers';

/** Route wrapper – the `key` resets all selections when moving to another product. */
export default function ProductDetail() {
  const { productId } = useParams();
  const product = getProductById(productId);

  if (!product) {
    return (
      <section className="container not-found">
        <p className="big-code">404</p>
        <h1>Product not found</h1>
        <p className="muted">This product may have been removed or the link is incorrect.</p>
        <div className="btn-row">
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/category/beds" className="btn btn-ghost">
            Browse Furniture
          </Link>
        </div>
      </section>
    );
  }

  return <ProductView key={product.id} product={product} />;
}

/* ------------------------------------------------------------------ */

/**
 * Plus / minus counter that never goes below `min` (or above 99).
 * It passes an updater function so rapid clicks are never lost.
 */
function Counter({ value, onChange, min = 0, label }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange((v) => Math.max(min, v - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange((v) => Math.min(99, v + 1))} aria-label={`Increase ${label}`}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

/** A ticked list of optional items ({ id, label, price, image? }) used for bed add-ons and extras. */
function CheckList({ legend, title, items, selected, setSelected }) {
  const toggle = (id) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  return (
    <fieldset className="panel">
      <legend className="sr-only">{legend}</legend>
      <h2 className="panel-title">{title}</h2>
      <div className="option-list">
        {items.map((item) => {
          const checked = selected.includes(item.id);
          return (
            <label key={item.id} className={`option ${checked ? 'selected' : ''}`}>
              <span className="option-label">
                <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
                {item.image && <SmartImage src={item.image} alt="" className="option-thumb" />}
                {item.label}
              </span>
              <span className="option-price">+{formatPKR(item.price)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ProductView({ product }) {
  const mode = getPricingMode(product);
  const options = useMemo(() => priceOptions(product), [product]); // sofa seaters or dining sizes, priced in admin
  const category = getCategory(product.category);
  const colors = product.availableColors;

  // ---------- user selections ----------
  const [activeImage, setActiveImage] = useState(0);
  const [viewerIndex, setViewerIndex] = useState(null); // full-screen photo viewer
  const [color, setColor] = useState(colors[0]);
  const [addons, setAddons] = useState([]); // array of addon ids
  // Sofas start as a full set (1 of each); the customer removes what they don't want
  const [seaters, setSeaters] = useState({ single: 1, double: 1, triple: 1 });
  const [variant, setVariant] = useState(DINING_VARIANTS[0].id);
  const [qty, setQty] = useState(1);
  // Extras (e.g. matching table) start selected as part of the full set; the customer can untick them
  const [extras, setExtras] = useState(() => product.extras.map((x) => x.id));

  // If a colour-specific image exists, show it; otherwise show the gallery image
  const mainImage = product.colorImages[color] || product.images[activeImage] || product.thumbnail;

  // ---------- live price calculation ----------
  const base = useMemo(() => {
    if (mode === 'bed') {
      return {
        total: product.basePrice,
        addonLabels: [],
        quantity: 1,
        breakdown: `Bed ${formatPKR(product.basePrice)}`,
      };
    }
    if (mode === 'sofa') {
      const chosen = options.filter((s) => seaters[s.id] > 0);
      const sum = chosen.reduce((s, item) => s + item.price * seaters[item.id], 0);
      // A sofa set is priced only by the seaters the customer picks
      return {
        total: sum,
        addonLabels: chosen.map((s) => `${seaters[s.id]} × ${s.label}`),
        quantity: 1,
        breakdown: chosen.length ? `Seaters ${formatPKR(sum)}` : 'No seaters selected',
      };
    }
    if (mode === 'dining') {
      const v = options.find((d) => d.id === variant) || options[0];
      return {
        total: v.price * qty,
        addonLabels: [`${v.label} variant`],
        quantity: qty,
        breakdown: `${formatPKR(v.price)} × ${qty}`,
      };
    }
    return {
      total: product.basePrice * qty,
      addonLabels: [],
      quantity: qty,
      breakdown: `${formatPKR(product.basePrice)} × ${qty}`,
    };
  }, [mode, product.basePrice, options, seaters, variant, qty]);

  // Add-ons (set per product in admin; beds fall back to the usual list) and extras are added once on top of the total.
  // Add-ons without a price stay hidden, so customers never see "+PKR 0".
  const addonItems = (product.bedAddons || (mode === 'bed' ? BED_ADDONS : [])).filter((a) => Number(a.price) > 0);
  const chosenAddons = addonItems.filter((a) => addons.includes(a.id));
  const addonsSum = chosenAddons.reduce((s, a) => s + Number(a.price || 0), 0);
  const chosenExtras = product.extras.filter((x) => extras.includes(x.id));
  const extrasSum = chosenExtras.reduce((s, x) => s + x.price, 0);
  const total = base.total + addonsSum + extrasSum;
  const addonLabels = [...base.addonLabels, ...chosenAddons.map((a) => a.label), ...chosenExtras.map((x) => x.label)];
  const quantity = base.quantity;
  const breakdown = `${base.breakdown}${addonsSum ? ` + add-ons ${formatPKR(addonsSum)}` : ''}${extrasSum ? ` + extras ${formatPKR(extrasSum)}` : ''}`;

  const whatsappUrl = buildWhatsAppUrl(
    buildProductMessage({ name: product.name, color, addons: addonLabels, quantity, total })
  );

  const related = getProductsByCategory(product.category).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <>
      <section className="section" style={{ paddingTop: 'clamp(1.5rem, 1rem + 2vw, 2.5rem)' }}>
        <div className="container">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: category?.name || 'Products', to: category ? `/category/${category.slug}` : '/' },
              { label: product.name },
            ]}
          />

          <div className="detail-grid">
            {/* ---------- Gallery ---------- */}
            <div className="detail-gallery">
              <button
                type="button"
                className="gallery-main gallery-zoom"
                style={{ '--media-bg': `url(${mainImage})` }}
                onClick={() => setViewerIndex(Math.max(0, product.images.indexOf(mainImage)))}
                aria-label="Open photo in full screen"
              >
                <SmartImage src={mainImage} alt={`${product.name} in ${color}`} loading="eager" key={mainImage} />
                <span className="zoom-hint" aria-hidden="true">
                  <Expand size={16} /> Click to view
                </span>
              </button>
              <ImageViewer
                images={product.images.length ? product.images : [product.thumbnail]}
                index={viewerIndex}
                onChange={(i) => {
                  setViewerIndex(i);
                  setActiveImage(i);
                }}
                onClose={() => setViewerIndex(null)}
                alt={product.name}
              />
              {product.images.length > 1 && (
                <div className="thumbs" role="group" aria-label="Product images">
                  {product.images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      className={`thumb ${i === activeImage && !product.colorImages[color] ? 'active' : ''}`}
                      onClick={() => setActiveImage(i)}
                      aria-label={`Show image ${i + 1} of ${product.images.length}`}
                      aria-pressed={i === activeImage}
                    >
                      <SmartImage src={img} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ---------- Info & customiser ---------- */}
            <div className="detail-info">
              <p className="eyebrow">{product.subtype}</p>
              <h1>{product.name}</h1>
              <p className="price lg">
                <small>
                  {mode === 'dining'
                    ? 'Starting from'
                    : mode === 'sofa'
                      ? `Full set (1 + 2 + 3 seater${product.extras.length ? ' + ' + product.extras.map((x) => x.label.toLowerCase()).join(' + ') : ''})`
                      : 'Base price'}
                </small>
                {formatPKR(
                  mode === 'dining'
                    ? options[0].price
                    : mode === 'sofa'
                      ? options.reduce((s, x) => s + x.price, 0) + product.extras.reduce((s, x) => s + x.price, 0)
                      : product.basePrice
                )}
              </p>
              <p className="detail-desc">{product.description}</p>

              {product.materials.length > 0 && (
                <div className="panel">
                  <h2 className="panel-title">Materials</h2>
                  <ul className="material-list">
                    {product.materials.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Colour customiser */}
              <div className="panel">
                <h2 className="panel-title">
                  Colour <span>Selected: {color}</span>
                </h2>
                <div className="swatches" role="radiogroup" aria-label="Choose a colour">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={color === c}
                      className={`swatch ${color === c ? 'active' : ''}`}
                      onClick={() => setColor(c)}
                    >
                      <span className="swatch-circle" style={{ background: COLOR_SWATCHES[c] || '#ccc' }} />
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sofa seater add-ons */}
              {mode === 'sofa' && (
                <div className="panel">
                  <h2 className="panel-title">Choose your seaters</h2>
                  <p className="muted" style={{ fontSize: 'var(--fs-sm)', marginTop: '-0.4rem' }}>
                    The full set is selected. Set any seater to 0 if you don’t need it.
                  </p>
                  <div className="option-list">
                    {options.map((s) => (
                      <div key={s.id} className={`option counter-row ${seaters[s.id] ? 'selected' : ''}`}>
                        <span className="option-label">
                          {s.label}
                          <span className="option-price">{formatPKR(s.price)}</span>
                        </span>
                        <Counter
                          label={s.label}
                          value={seaters[s.id]}
                          onChange={(update) => setSeaters((prev) => ({ ...prev, [s.id]: update(prev[s.id]) }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dining table variants */}
              {mode === 'dining' && (
                <fieldset className="panel">
                  <legend className="sr-only">Table size</legend>
                  <h2 className="panel-title">Choose size</h2>
                  <div className="option-list">
                    {options.map((v) => (
                      <label key={v.id} className={`option ${variant === v.id ? 'selected' : ''}`}>
                        <span className="option-label">
                          <input type="radio" name="dining-variant" checked={variant === v.id} onChange={() => setVariant(v.id)} />
                          {v.label}
                        </span>
                        <span className="option-price">{formatPKR(v.price)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* Quantity – chairs, simple tables and dining tables */}
              {(mode === 'quantity' || mode === 'dining') && (
                <div className="panel counter-row">
                  <h2 className="panel-title" style={{ margin: 0 }}>
                    Quantity
                  </h2>
                  <Counter label="quantity" value={qty} onChange={setQty} min={1} />
                </div>
              )}

              {/* Add-ons – every category */}
              {addonItems.length > 0 && (
                <CheckList
                  legend="Add-ons"
                  title={mode === 'bed' ? 'Complete the bedroom set' : 'Add-ons'}
                  items={addonItems}
                  selected={addons}
                  setSelected={setAddons}
                />
              )}

              {/* Product-specific extras, e.g. matching table */}
              {product.extras.length > 0 && (
                <CheckList legend="Extras" title="Complete the set" items={product.extras} selected={extras} setSelected={setExtras} />
              )}

              {/* Live total */}
              <div className="total-box" aria-live="polite">
                <div>
                  <small>Total estimated price</small>
                  <strong>{formatPKR(total)}</strong>
                </div>
                <span className="total-breakdown">{breakdown}</span>
              </div>

              {total > 0 ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg btn-block">
                  <WhatsAppIcon size={22} /> Enquire on WhatsApp
                </a>
              ) : (
                <p className="field-error" role="alert" style={{ textAlign: 'center' }}>
                  Please choose at least one item to send an enquiry.
                </p>
              )}

              <p className="detail-note">
                <Truck size={15} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} /> Free delivery
                &amp; fitting in Lahore ·{' '}
                <ShieldCheck size={15} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} /> Termite
                &amp; polish guarantee. Final price is confirmed on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-alt" aria-labelledby="related-title">
          <div className="container">
            <header className="section-head">
              <p className="eyebrow">You may also like</p>
              <h2 id="related-title">More {category?.name?.toLowerCase() || 'furniture'}</h2>
            </header>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
