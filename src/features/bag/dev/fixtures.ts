import type { BagItem, CatalogSnapshot } from "../model/bag";

/**
 * Dev-only datasets for stress-testing the bag page (`?data=` in
 * development). Each one is a saved bag plus the catalog it is reconciled
 * against, so the notice, sold-out and unavailable lines come out of the real
 * reconciliation. `DevBagItems` swaps them into the store without touching
 * the bag saved in localStorage. Keep them: they are the regression check for
 * the next change to the page.
 */

const CDN = "https://cdn.dummyjson.com/product-images";

export type DevBagData = {
  /** The bag as saved, before reconciliation. */
  items: BagItem[];
  /** Current prices and stock the page reconciles the bag with. */
  catalog: CatalogSnapshot;
};

type Line = Partial<BagItem> & Pick<BagItem, "productId" | "title">;

function line({ productId, ...overrides }: Line): BagItem {
  return {
    productId,
    sku: `DEV-BAG-${String(productId).padStart(4, "0")}`,
    slug: "dev-bag-line",
    price: 29.99,
    originalPrice: null,
    image: `${CDN}/mens-shirts/man-plaid-shirt/1.webp`,
    quantity: 1,
    stock: 20,
    status: "available",
    ...overrides,
  };
}

/** The catalog agrees with every saved line: nothing to reconcile. */
function sameAsSaved(items: readonly BagItem[]): CatalogSnapshot {
  return Object.fromEntries(
    items.map((item) => [
      item.productId,
      { price: item.price, originalPrice: item.originalPrice, stock: item.stock },
    ]),
  );
}

const worstItems: BagItem[] = [
  // Long real-sounding name with markup that must render as text; six-digit
  // price; one in stock, so the stepper sits at its minimum and maximum.
  line({
    productId: 901,
    title:
      "Women's 18K Gold-Plated Sterling Silver Cubic Zirconia Tennis Bracelet with Adjustable Box Clasp </script><b>Limited</b>",
    price: 36999.99,
    originalPrice: 43529.4,
    image: `${CDN}/womens-jewellery/green-crystal-earring/1.webp`,
    stock: 1,
  }),
  // 999 units of a five-digit price: an eight-digit line total.
  line({
    productId: 902,
    title: "Rolex Submariner Watch",
    price: 13999.99,
    image: `${CDN}/mens-watches/rolex-submariner-watch/1.webp`,
    quantity: 999,
    stock: 999,
  }),
  // Vietnamese diacritics, emoji, a photo that 404s, 99% off.
  line({
    productId: 903,
    title: "Áo dài lụa thêu tay — Nguyễn Thị Minh Khai 🌸✨",
    price: 0.99,
    originalPrice: 99,
    image: `${CDN}/womens-dresses/this-image-does-not-exist/1.webp`,
    quantity: 3,
  }),
  // CJK without spaces; the price went up since it was added.
  line({
    productId: 904,
    title: "手織りリネンのラップワンピース（ベルト付き・ポケット付き）",
    price: 49.99,
    originalPrice: 58.81,
    image: `${CDN}/womens-dresses/dress-pea/1.webp`,
  }),
  // Right-to-left name; sold out since it was added.
  line({
    productId: 905,
    title: "فستان كتان مطرز يدويًا بأكمام طويلة",
    price: 89.99,
    image: `${CDN}/womens-dresses/corset-with-black-skirt/1.webp`,
    quantity: 2,
  }),
  // Three letters; no longer in the catalog.
  line({
    productId: 906,
    title: "Tee",
    price: 9.99,
    image: `${CDN}/tops/blue-frock/1.webp`,
  }),
  // One long hyphenated word; the stock fell below the saved quantity.
  line({
    productId: 907,
    title: "Damen-Leinenkleid-Sommerkollektion-Sonderedition-Naturweiß",
    price: 64.5,
    originalPrice: 64.99,
    image: `${CDN}/womens-dresses/marni-red-&-black-suit/1.webp`,
    quantity: 10,
    stock: 10,
  }),
  // A code as the name (no spaces) and a free item.
  line({
    productId: 908,
    title: "WOM-JEW-NEC-203-GOLD-CHAIN-45CM-GIFT-WITH-PURCHASE",
    price: 0,
    image: `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
  }),
];

const worst: DevBagData = {
  items: worstItems,
  catalog: {
    // 906 is missing: it left the catalog.
    ...sameAsSaved(worstItems.filter((item) => item.productId !== 906)),
    904: { price: 54.99, originalPrice: 58.81, stock: 20 },
    905: { price: 89.99, originalPrice: null, stock: 0 },
    907: { price: 64.5, originalPrice: 64.99, stock: 4 },
  },
};

/** Exactly one of everything: one line, one unit, one in stock. */
const one: DevBagData = (() => {
  const items = [
    line({
      productId: 911,
      title: "Man Plaid Shirt",
      price: 34.99,
      image: `${CDN}/mens-shirts/man-plaid-shirt/1.webp`,
      stock: 1,
    }),
  ];
  return { items, catalog: sameAsSaved(items) };
})();

const PRODUCTS: Pick<BagItem, "title" | "image" | "price" | "originalPrice">[] = [
  {
    title: "Blue & Black Check Shirt",
    image: `${CDN}/mens-shirts/blue-&-black-check-shirt/1.webp`,
    price: 29.99,
    originalPrice: 35.43,
  },
  {
    title: "Dress Pea",
    image: `${CDN}/womens-dresses/dress-pea/1.webp`,
    price: 49.99,
    originalPrice: null,
  },
  {
    title: "Black Sun Glasses",
    image: `${CDN}/sunglasses/black-sun-glasses/1.webp`,
    price: 29.99,
    originalPrice: 34.2,
  },
  {
    title: "Blue Women's Handbag",
    image: `${CDN}/womens-bags/blue-women's-handbag/1.webp`,
    price: 49.99,
    originalPrice: 52.6,
  },
  {
    title: "Green Oval Earring",
    image: `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
    price: 24.99,
    originalPrice: null,
  },
];

function catalogLines(count: number, firstId: number) {
  return Array.from({ length: count }, (_, index) => {
    const product = PRODUCTS[index % PRODUCTS.length]!;
    return line({
      productId: firstId + index,
      ...product,
      title: `${product.title} ${index + 1}`,
      quantity: (index % 3) + 1,
    });
  });
}

/** Sixty lines, nothing changed: the long list and its summary. */
const sixty: DevBagData = (() => {
  const items = catalogLines(60, 1000);
  return { items, catalog: sameAsSaved(items) };
})();

/** Every line sold out since it was added: nothing left to buy. */
const soldOut: DevBagData = (() => {
  const items = catalogLines(4, 1100);
  return {
    items,
    catalog: Object.fromEntries(
      items.map((item) => [
        item.productId,
        { price: item.price, originalPrice: item.originalPrice, stock: 0 },
      ]),
    ),
  };
})();

/** Every price changed (up and down), two quantities cut: the longest notice. */
const changed: DevBagData = (() => {
  const items = catalogLines(12, 1200);
  return {
    items,
    catalog: Object.fromEntries(
      items.map((item, index) => [
        item.productId,
        {
          price: index % 2 === 0 ? item.price + 5 : item.price - 2.5,
          originalPrice: item.originalPrice,
          stock: index < 2 ? 1 : 20,
        },
      ]),
    ),
  };
})();

const empty: DevBagData = { items: [], catalog: {} };

export const DEV_BAG_DATASETS = {
  worst: () => worst,
  empty: () => empty,
  one: () => one,
  sixty: () => sixty,
  "sold-out": () => soldOut,
  changed: () => changed,
} satisfies Record<string, () => DevBagData>;

export type DevBagDataset = keyof typeof DEV_BAG_DATASETS;

export function isDevBagDataset(value: unknown): value is DevBagDataset {
  return typeof value === "string" && Object.hasOwn(DEV_BAG_DATASETS, value);
}
