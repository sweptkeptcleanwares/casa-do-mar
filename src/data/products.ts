export interface Product {
  name: string;
  blurb: string;
  why: string;
  price: string;
  link: string;      // swap for each product's exact Shopify URL
  image?: string;    // optional: photo URL, Pinterest-friendly
}

const STORE = 'https://sweptandkept.myshopify.com';

export const products: Product[] = [
  {
    name: 'Copper-Scouring Pad Set',
    blurb: 'The gentle way to rescue burnt pans and glazed tile.',
    why: 'Scrubs without scratching — the azulejo-safe classic.',
    price: '€4–6',
    link: STORE,
  },
  {
    name: 'Microfiber Butterfly Duster',
    blurb: 'Reaches ceiling corners, blinds and behind the fridge.',
    why: 'One swipe, no ladder, no dust cloud. A weekly essential.',
    price: '€5–8',
    link: STORE,
  },
  {
    name: 'Portuguese Cotton Cleaning Cloths (12-pack)',
    blurb: 'Thick, absorbent, washable — the anti-paper-towel.',
    why: 'Soft on glass, tough on counters. Bleach-proof white.',
    price: '€9–12',
    link: STORE,
  },
  {
    name: 'Tile & Grout Detail Brush Set',
    blurb: 'Tiny brushes for the lines between the tiles.',
    why: 'Grout is where a clean house keeps its secrets. This wins.',
    price: '€4–7',
    link: STORE,
  },
  {
    name: 'Streak-Free Spray Bottle (Mist Trigger)',
    blurb: 'Fine even mist — half the product, twice the shine.',
    why: 'The humble tool that makes every cleaner work better.',
    price: '€3–5',
    link: STORE,
  },
  {
    name: 'Lemon & Sea-Salt Surface Scrub',
    blurb: 'Kitchen-scented powder scrub for sinks and tubs.',
    why: 'Smells like a Sunday clean in Lisbon. Works like it too.',
    price: '€6–9',
    link: STORE,
  },
];
