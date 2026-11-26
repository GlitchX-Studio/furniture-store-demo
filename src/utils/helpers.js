import products from '../data/products.json';
import { liveProducts } from '../lib/live';
import { BUSINESS } from '../config/business';
import { ALL_COLORS, getCategory } from '../data/categories';

/* ------------------------------------------------------------------ */
/*  Price formatting                                                   */
/* ------------------------------------------------------------------ */

/** Format a number as "PKR 100,000". Safe for missing / invalid values. */
export const formatPKR = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 'PKR —';
  return `PKR ${num.toLocaleString('en-PK')}`;
};

/* ------------------------------------------------------------------ */
/*  Product helpers (defensive – never crash on missing properties)    */
/* ------------------------------------------------------------------ */

/** Extras ("Complete the set") are hidden for now; set to true to show them again. */
export const SHOW_EXTRAS = false;

/** Normalise a raw product so components can rely on every field existing. */
export const normalizeProduct = (p = {}) => ({
  id: String(p.id ?? ''),
  name: p.name || 'Untitled Product',
  category: (p.category || '').toLowerCase(),
  categoryName: getCategory(p.category)?.name || 'Furniture',
  subtype: p.subtype || 'Furniture',
  description: p.description || 'Details coming soon. Contact us on WhatsApp for more information.',
  basePrice: Number(p.basePrice) || 0,
  images: Array.isArray(p.images) && p.images.length ? p.images : p.thumbnail ? [p.thumbnail] : [],
  thumbnail: p.thumbnail || (Array.isArray(p.images) ? p.images[0] : '') || '',
  availableColors:
    Array.isArray(p.availableColors) && p.availableColors.length ? p.availableColors : ALL_COLORS,
  colorImages: p.colorImages && typeof p.colorImages === 'object' ? p.colorImages : {},
  materials: Array.isArray(p.materials) ? p.materials : [],
  // Optional product-specific extras, e.g. a matching table: [{ id, label, price, image? }]
  extras: SHOW_EXTRAS && Array.isArray(p.extras)
    ? p.extras.filter((x) => x && x.id && x.label).map((x) => ({ ...x, price: Number(x.price) || 0 }))
    : [],
  // Admin-edited add-ons for this product (any category); null = beds use BED_ADDONS, others none
  bedAddons: Array.isArray(p.bedAddons) ? p.bedAddons : null,
  // Sofa seater / dining size prices set in admin, by option id (see priceOptions)
  prices: p.prices && typeof p.prices === 'object' ? p.prices : {},
  featured: Boolean(p.featured),
  tags: Array.isArray(p.tags) ? p.tags : [],
});

// Live products from the database (edited in /admin); the built-in list is the fallback if it's unreachable.
const live = await liveProducts;

/** All products, normalised once at start-up. */
export const ALL_PRODUCTS = (live?.map((r) => r.data) ?? products).map(normalizeProduct);

export const getProductById = (id) => ALL_PRODUCTS.find((p) => p.id === String(id));

export const getProductsByCategory = (slug) =>
  ALL_PRODUCTS.filter((p) => p.category === String(slug || '').toLowerCase());

export const getFeaturedProducts = () => ALL_PRODUCTS.filter((p) => p.featured);

/** Instant search across name, category, subtype, description and tags. */
export const searchProducts = (query) => {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  return ALL_PRODUCTS.filter((p) => {
    const haystack = [p.name, p.categoryName, p.subtype, p.description, ...p.tags, ...p.materials]
      .join(' ')
      .toLowerCase();
    // every typed word must appear somewhere
    return words.every((w) => haystack.includes(w));
  });
};

/* ------------------------------------------------------------------ */
/*  Pricing rules                                                      */
/* ------------------------------------------------------------------ */

export const BED_ADDONS = [
  // Demo prices; the admin can set each bed's own prices.
  { id: 'side-tables', label: 'Side Tables', price: 25000 },
  { id: 'dressing-table', label: 'Dressing Table', price: 40000 },
  { id: 'wardrobe-3', label: '3-Door Wardrobe', price: 85000 },
  { id: 'wardrobe-4', label: '4-Door Wardrobe', price: 110000 },
];

export const SOFA_SEATERS = [
  { id: 'single', label: 'Single Seater', price: 20000 },
  { id: 'double', label: 'Double Seater', price: 30000 },
  { id: 'triple', label: 'Triple Seater', price: 40000 },
];

export const DINING_VARIANTS = [
  { id: '4-seater', label: '4-Seater', price: 80000 },
  { id: '6-seater', label: '6-Seater', price: 100000 },
];

/**
 * Decide which pricing UI a product uses:
 *  - "bed"      → base price + optional add-ons (checkboxes)
 *  - "sofa"     → base price + extra seater counters
 *  - "dining"   → 4/6-seater variant × quantity
 *  - "quantity" → unit price × quantity (chairs & tables)
 */
export const getPricingMode = (product) => {
  if (!product) return 'quantity';
  if (product.category === 'beds') return 'bed';
  if (product.category === 'sofas') return 'sofa';
  if (product.category === 'dining-tables') return 'dining';
  return 'quantity';
};

/** A sofa's seaters or a dining table's sizes, with the prices set in admin (the usual price where none is saved). Empty for other products. */
export const priceOptions = (product) =>
  ({ sofa: SOFA_SEATERS, dining: DINING_VARIANTS }[getPricingMode(product)] ?? []).map((x) => ({
    ...x,
    price: Number(product.prices?.[x.id]) || x.price,
  }));

/** Lowest price a customer can pay – used for "Starting from" labels. */
/* ------------------------------------------------------------------ */
/*  WhatsApp helpers                                                   */
/* ------------------------------------------------------------------ */

/** Build a safe, URL-encoded wa.me link with a pre-filled message. */
export const buildWhatsAppUrl = (message = '', number = BUSINESS.whatsappNumber) =>
  `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

/** Build the product enquiry message in the exact format requested. */
export const buildProductMessage = ({ name, color, addons, quantity, total }) =>
  [
    `Hi, I want to inquire about ${name}.`,
    `Color: ${color || 'Not selected'}.`,
    `Add-ons: ${addons && addons.length ? addons.join(', ') : 'None'}.`,
    `Quantity: ${quantity || 1}.`,
    `Total Estimated Price: ${formatPKR(total)}.`,
    'Please share more details and images.',
  ].join('\n');
