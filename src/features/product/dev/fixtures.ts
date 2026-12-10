import type { ProductSummary } from "@/features/catalog/model/product";

import type { Product, ProductReview } from "../model/product";

/**
 * Dev-only datasets for stress-testing the PDP (`?data=` in development).
 * They replace the product at the data boundary, after the route is
 * resolved, so the URL stays the real one. Keep them: they are the
 * regression check for the next change to the page.
 */

const CDN = "https://cdn.dummyjson.com/product-images";

export type DevProductData = {
  product: Product;
  related: ProductSummary[];
  categoryName: string;
};

function related(
  id: number,
  title: string,
  image: string,
  overrides: Partial<ProductSummary> = {},
): ProductSummary {
  return {
    id,
    slug: "related",
    sku: `WOM-JEW-REL-${String(id).padStart(3, "0")}`,
    title,
    brand: null,
    category: "womens-jewellery",
    price: 39.99,
    originalPrice: 47.04,
    discountPercent: 15,
    rating: 4.1,
    thumbnail: image,
    image,
    createdAt: "2026-11-01T00:00:00.000Z",
    stock: 20,
    availability: "in-stock",
    tags: [],
    ...overrides,
  };
}

const LONG_COMMENT =
  "Bought it for my sister's wedding and it arrived two days before the event, well packed. The chain is thinner than it looks in the photos and the clasp is a bit fiddly, but the stones catch the light beautifully. Would buy again if it came in rose gold — and please add a gift box option!";

const REVIEWERS = [
  "Aleksandra Wiśniewska-Kowalczyk",
  "Jo",
  "María José García-Fernández de la Torre",
  "Nguyễn Thị Minh Khai",
  "Bartholomew Fitzgerald III",
];

const COMMENTS = [
  LONG_COMMENT,
  "",
  "Great value for money!",
  "Not as described.",
  "👍👍👍",
];

/** 50 reviews: long names, an empty comment, a long one, emoji, ratings 0 to 5. */
function manyReviews(): ProductReview[] {
  return Array.from({ length: 50 }, (_, index) => ({
    reviewerName: REVIEWERS[index % REVIEWERS.length]!,
    rating: index === 3 ? 0 : 5 - (index % 5),
    comment: COMMENTS[index % COMMENTS.length]!,
    date: new Date(Date.UTC(2026, 10, 30) - index * 86_400_000).toISOString(),
  }));
}

const worst: DevProductData = {
  categoryName: "Womens Jewellery",
  product: {
    id: 83,
    slug: "blue-black-check-shirt",
    sku: "MEN-FAS-BLU-083",
    // Long but real-sounding title, with markup that must render as text.
    title:
      "Women's 18K Gold-Plated Sterling Silver Cubic Zirconia Tennis Bracelet with Adjustable Box Clasp </script><b>Limited</b>",
    brand: null,
    category: "womens-jewellery",
    // Six-digit price and the biggest discount below 100%.
    price: 36999.99,
    originalPrice: 3699999,
    discountPercent: 99,
    rating: 2.06,
    thumbnail: `${CDN}/womens-jewellery/green-crystal-earring/thumbnail.webp`,
    image: `${CDN}/womens-jewellery/green-crystal-earring/1.webp`,
    createdAt: "2026-11-30T00:00:00.000Z",
    stock: 1,
    availability: "low-stock",
    tags: [],
    description:
      "Handcrafted in 925 sterling silver with an 18K gold plating, this tennis bracelet features 42 brilliant-cut cubic zirconia stones set in a four-prong basket. The adjustable box clasp with a double safety latch fits wrists from 15 to 19 cm. Hypoallergenic, nickel-free and tarnish-resistant. Supplied with a polishing cloth and a care card. Note: each stone is hand-set, so slight variations in spacing are part of the piece's character and not a defect. https://www.example.com/care-instructions/sterling-silver-gold-plated-jewellery",
    images: [
      `${CDN}/womens-jewellery/green-crystal-earring/1.webp`,
      // Wide photo and tall photo.
      `${CDN}/sunglasses/black-sun-glasses/1.webp`,
      `${CDN}/womens-bags/blue-women's-handbag/1.webp`,
      // A photo that 404s.
      `${CDN}/womens-jewellery/this-image-does-not-exist/1.webp`,
      `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
      `${CDN}/womens-jewellery/tropical-earring/1.webp`,
    ],
    reviews: manyReviews(),
    details: {
      shipping: "Ships overnight",
      returns:
        "90 days return policy. Items must be unworn, in the original packaging, with all tags attached; engraved or personalised pieces cannot be returned unless faulty. Return shipping is free for store credit and deducted from the refund otherwise.",
      warranty: "Lifetime warranty",
    },
  },
  related: [
    related(
      201,
      "Women's Sterling Silver Freshwater Pearl Drop Earrings with Lever Back Closure",
      `${CDN}/womens-jewellery/green-oval-earring/1.webp`,
    ),
    related(202, "Ring", `${CDN}/womens-jewellery/tropical-earring/1.webp`, {
      stock: 0,
      availability: "out-of-stock",
    }),
    related(
      203,
      "WOM-JEW-NEC-203-GOLD-CHAIN-45CM",
      `${CDN}/womens-jewellery/green-crystal-earring/1.webp`,
      { price: 0.99, originalPrice: 99, discountPercent: 99 },
    ),
    related(
      204,
      "Café Crème Charm — Édition Limitée",
      `${CDN}/womens-jewellery/this-image-does-not-exist/1.webp`,
      { rating: 0 },
    ),
  ],
};

/** Everything optional missing: no photos, text, reviews, details or related; sold out. */
const empty: DevProductData = {
  categoryName: "Mens Shirts",
  related: [],
  product: {
    ...worst.product,
    title: "Shirt",
    category: "mens-shirts",
    price: 0,
    originalPrice: null,
    discountPercent: 0,
    rating: 0,
    stock: 0,
    availability: "out-of-stock",
    description: "",
    // No API images: the mapper falls back to the thumbnail, here one that 404s.
    image: `${CDN}/mens-shirts/this-image-does-not-exist/thumbnail.webp`,
    images: [`${CDN}/mens-shirts/this-image-does-not-exist/thumbnail.webp`],
    reviews: [],
    details: { shipping: null, returns: null, warranty: null },
  },
};

/** Exactly one of everything: singular labels and single-item layouts. */
const one: DevProductData = {
  categoryName: "Mens Shirts",
  related: [worst.related[0]!],
  product: {
    ...worst.product,
    title: "Man Plaid Shirt",
    brand: "Classic Wear",
    category: "mens-shirts",
    price: 34.99,
    // Discount under 1%: no original price.
    originalPrice: null,
    discountPercent: 0,
    rating: 5,
    stock: 1,
    description: "Plaid shirt.",
    image: `${CDN}/mens-shirts/man-plaid-shirt/1.webp`,
    images: [`${CDN}/mens-shirts/man-plaid-shirt/1.webp`],
    reviews: [
      {
        reviewerName: "Jo",
        rating: 5,
        comment: "Perfect.",
        date: "2026-11-30T09:41:02.053Z",
      },
    ],
    details: { shipping: "Ships in 1 business day", returns: null, warranty: null },
  },
};

export const DEV_PRODUCT_DATASETS = {
  worst: () => worst,
  empty: () => empty,
  one: () => one,
} satisfies Record<string, () => DevProductData>;

export type DevProductDataset = keyof typeof DEV_PRODUCT_DATASETS;

export function isDevProductDataset(value: unknown): value is DevProductDataset {
  return typeof value === "string" && Object.hasOwn(DEV_PRODUCT_DATASETS, value);
}
