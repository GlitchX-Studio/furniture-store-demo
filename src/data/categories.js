import { liveCategories } from '../lib/live';

/**
 * Category metadata – titles, descriptions, images, subtypes and
 * the visual "mood" class used to theme each category page.
 * The `slug` must match the `category` field in products.json.
 * Live categories (added in /admin) come from the database; this list is the fallback.
 */
const BUILT_IN = [
  {
    slug: 'beds',
    name: 'Beds',
    tagline: 'Rest in handcrafted comfort',
    description:
      'Platform, panel and storage beds built from solid wood and premium boards — designed for peaceful nights and lasting strength.',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&q=75&auto=format&fit=crop',
    mood: 'mood-beds',
    subtypes: ['Platform Bed', 'Panel Bed', 'Storage Bed'],
  },
  {
    slug: 'sofas',
    name: 'Sofas',
    tagline: 'Living rooms made for gathering',
    description:
      'From space-saving sofa come beds to grand sectionals and graceful diwans — seating that welcomes family and guests in style.',
    image:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&q=75&auto=format&fit=crop',
    mood: 'mood-sofas',
    subtypes: ['Sofa come Bed', 'Couch', 'Diwan', 'Sectional Sofa', 'Curved Sofa'],
  },
  {
    slug: 'chairs',
    name: 'Chairs',
    tagline: 'Refined seating for every room',
    description:
      'Accent chairs, bar stools, counter chairs and classic ladder backs — crafted for comfort, posture and timeless good looks.',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=1000&q=75&auto=format&fit=crop',
    mood: 'mood-chairs',
    subtypes: [
      'Bedroom Chairs',
      'Counter Chair',
      'Bar Stool',
      'Accent Chairs',
      'Stool',
      'Ladder Back Chair',
    ],
  },
  {
    slug: 'tables',
    name: 'Tables',
    tagline: 'Architectural wood, everyday function',
    description:
      'Coffee, end and console tables with rich grain and solid joinery — beautiful, practical pieces for every room.',
    image:
      'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=1000&q=75&auto=format&fit=crop',
    mood: 'mood-tables',
    subtypes: ['Coffee Table', 'End Table', 'Console Table'],
  },
  {
    slug: 'dining-tables',
    name: 'Dining Tables',
    tagline: 'Where every family meal begins',
    description:
      'Solid Sheesham and Kail wood dining tables in 4-seater and 6-seater sizes — built to gather the whole family around.',
    image:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1000&q=75&auto=format&fit=crop',
    mood: 'mood-dining',
    subtypes: ['Dining Table'],
  },
];

const live = await liveCategories;
export const CATEGORIES = live?.length ? live.map((r) => r.data) : BUILT_IN;

/** Find a category by its slug (returns undefined if not found). */
export const getCategory = (slug) =>
  CATEGORIES.find((c) => c.slug === String(slug || '').toLowerCase());

/** Colour names → swatch colours used by the colour customizer. */
export const COLOR_SWATCHES = {
  Red: '#a32a2a',
  Black: '#1d1a18',
  Yellow: '#d9a320',
  White: '#ffffff',
  'Cream White': '#efe4cf',
};

export const ALL_COLORS = Object.keys(COLOR_SWATCHES);
