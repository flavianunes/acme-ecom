import type { ProductSummary } from "../model/product";

/**
 * Dev-only datasets for stress-testing the storefront (`?data=` in
 * development). The worst case mixes plausible extremes across the first
 * rows, the ones on screen. Keep it: it is the regression check for the
 * next change to the card or the grid.
 */

const CDN = "https://cdn.dummyjson.com/product-images";

function product(
  id: number,
  overrides: Partial<ProductSummary> & Pick<ProductSummary, "title">,
): ProductSummary {
  return {
    id,
    slug: "product",
    sku: `WOR-STC-ASE-${String(id).padStart(3, "0")}`,
    brand: null,
    category: "womens-watches",
    price: 49.99,
    originalPrice: 58.81,
    discountPercent: 15,
    rating: 4.2,
    thumbnail: `${CDN}/womens-watches/watch-gold-for-women/thumbnail.webp`,
    image: `${CDN}/womens-watches/watch-gold-for-women/1.webp`,
    createdAt: new Date(Date.UTC(2026, 11, 1) - id * 86_400_000).toISOString(),
    stock: 12,
    availability: "in-stock",
    tags: [],
    ...overrides,
  };
}

const WORST_ROWS: ProductSummary[] = [
  // Lead tile: long but real-sounding title, six-digit price.
  product(1, {
    title: "Women's Water-Resistant Stainless Steel Chronograph Watch with Leather Strap",
    slug: "womens-water-resistant-stainless-steel-chronograph-watch-with-leather-strap",
    price: 36999.99,
    originalPrice: 46016.4,
    discountPercent: 20,
  }),
  // Shortest title, sold out.
  product(2, {
    title: "Bag",
    slug: "bag",
    stock: 0,
    availability: "out-of-stock",
    image: `${CDN}/womens-bags/blue-women's-handbag/1.webp`,
  }),
  // Code-like title with no spaces (pasted from a supplier sheet).
  product(3, {
    title: "WOM-BRD-DRE-180-BLACK-SATIN-MAXI-XXL",
    slug: "wom-brd-dre-180-black-satin-maxi-xxl",
    image: `${CDN}/womens-dresses/dress-pea/1.webp`,
  }),
  // Largest discount the schema allows below 100%, sub-dollar price.
  product(4, {
    title: "Party Glasses",
    slug: "party-glasses",
    price: 0.99,
    originalPrice: 99,
    discountPercent: 99,
    image: `${CDN}/sunglasses/party-glasses/1.webp`,
  }),
  // Diacritics, em dash, zero rating, last unit in stock.
  product(5, {
    title: "Café Crème Linen Shirt — Édition Limitée",
    slug: "cafe-creme-linen-shirt-edition-limitee",
    rating: 0,
    stock: 1,
    availability: "low-stock",
    image: `${CDN}/mens-shirts/man-plaid-shirt/1.webp`,
  }),
  // Image URL that 404s.
  product(6, {
    title: "Leather Belt Watch",
    slug: "leather-belt-watch",
    image: `${CDN}/womens-watches/this-image-does-not-exist/1.webp`,
  }),
  // Markup in the title must render as text.
  product(7, {
    title: "Tee <b>Limited</b> & Co. &amp; Friends",
    slug: "tee-b-limited-b-co-amp-friends",
    image: `${CDN}/tops/blue-frock/1.webp`,
  }),
  // Free item, no discount.
  product(8, {
    title: "Gift Card Sleeve",
    slug: "gift-card-sleeve",
    price: 0,
    originalPrice: null,
    discountPercent: 0,
    image: `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
  }),
  // Two products with the same name.
  product(9, {
    title: "Black Sun Glasses",
    slug: "black-sun-glasses",
    image: `${CDN}/sunglasses/black-sun-glasses/1.webp`,
  }),
  product(10, {
    title: "Black Sun Glasses",
    slug: "black-sun-glasses",
    image: `${CDN}/sunglasses/black-sun-glasses/1.webp`,
  }),
];

/** 1,284 products: thousands in counts and a long "Ver mais" trail. */
function huge(): ProductSummary[] {
  return Array.from({ length: 1284 }, (_, index) =>
    index < WORST_ROWS.length
      ? WORST_ROWS[index]!
      : product(index + 1, {
          title: `Everyday Product ${index + 1}`,
          slug: "everyday-product",
        }),
  );
}

export const DEV_DATASETS = {
  worst: () => huge().slice(0, 64),
  empty: () => [],
  one: () => [WORST_ROWS[4]!],
  huge,
} satisfies Record<string, () => ProductSummary[]>;

export type DevDataset = keyof typeof DEV_DATASETS;

export function isDevDataset(value: unknown): value is DevDataset {
  return typeof value === "string" && Object.hasOwn(DEV_DATASETS, value);
}
