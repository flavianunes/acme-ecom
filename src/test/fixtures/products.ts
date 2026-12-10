import type { ApiProductSummary } from "@/features/catalog/model/schemas";
import type { ProductSummary } from "@/features/catalog/model/product";
import type { Product } from "@/features/product/model/product";

/** Real DummyJSON sample: fashion (with and without brand, out of stock) and outside the allowlist. */
export const apiProducts = [
  {
    id: 83,
    title: "Blue & Black Check Shirt",
    price: 29.99,
    discountPercentage: 15.35,
    rating: 3.64,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp",
    category: "mens-shirts",
    brand: "Fashion Trends",
    sku: "MEN-FAS-BLU-083",
    stock: 38,
    availabilityStatus: "In Stock",
    tags: ["clothing", "men's shirts"],
    images: [
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    ],
    meta: { createdAt: "2025-10-22T19:25:21.258Z" },
  },
  {
    id: 1,
    title: "Essence Mascara Lash Princess",
    price: 9.99,
    discountPercentage: 10.48,
    rating: 2.56,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
    category: "beauty",
    brand: "Essence",
    sku: "BEA-ESS-ESS-001",
    stock: 99,
    availabilityStatus: "In Stock",
    tags: ["beauty", "mascara"],
    images: [
      "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp",
    ],
    meta: { createdAt: "2025-10-09T14:47:01.588Z" },
  },
  {
    id: 177,
    title: "Black Women's Gown",
    price: 129.99,
    discountPercentage: 10.48,
    rating: 3.64,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/thumbnail.webp",
    category: "womens-dresses",
    sku: "WOM-BRD-BLA-177",
    stock: 25,
    availabilityStatus: "In Stock",
    tags: ["clothing", "gowns"],
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
    ],
    meta: { createdAt: "2025-01-09T15:20:20.077Z" },
  },
  {
    id: 154,
    title: "Black Sun Glasses",
    price: 29.99,
    discountPercentage: 0.62,
    rating: 4.41,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/thumbnail.webp",
    category: "sunglasses",
    brand: "Fashion Shades",
    sku: "SUN-FAS-BLA-154",
    stock: 4,
    availabilityStatus: "Low Stock",
    tags: ["eyewear", "sunglasses"],
    images: [
      "https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp",
    ],
    meta: { createdAt: "2025-09-07T18:03:27.535Z" },
  },
  {
    id: 193,
    title: "Watch Gold for Women",
    price: 799.99,
    discountPercentage: 18.34,
    rating: 4.24,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/thumbnail.webp",
    category: "womens-watches",
    brand: "Fashion Gold",
    sku: "WOM-FAS-WAT-193",
    stock: 0,
    availabilityStatus: "Out of Stock",
    tags: ["watches", "women's watches"],
    images: [
      "https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/1.webp",
    ],
    meta: { createdAt: "2024-10-14T00:47:33.459Z" },
  },
] satisfies ApiProductSummary[];

const CDN_83 =
  "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt";

/**
 * Real `GET /products/{id}` payloads (trimmed to the fields the PDP reads, plus
 * `reviewerEmail`, which the app must drop). Keyed by id.
 */
export const apiProductDetails: Record<number, Record<string, unknown>> = {
  83: {
    ...apiProducts[0],
    description:
      "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern. Made from high-quality fabric, it's suitable for both casual and semi-formal occasions.",
    images: [1, 2, 3, 4].map((n) => `${CDN_83}/${n}.webp`),
    reviews: [
      {
        rating: 1,
        comment: "Waste of money!",
        date: "2025-04-30T09:41:02.053Z",
        reviewerName: "Logan Lee",
        reviewerEmail: "logan.lee@x.dummyjson.com",
      },
      {
        rating: 5,
        comment: "Very satisfied!",
        date: "2025-04-30T09:41:02.053Z",
        reviewerName: "Zachary Lee",
        reviewerEmail: "zachary.lee@x.dummyjson.com",
      },
      {
        rating: 4,
        comment: "Fast shipping!",
        date: "2025-04-30T09:41:02.053Z",
        reviewerName: "Aurora Rodriguez",
        reviewerEmail: "aurora.rodriguez@x.dummyjson.com",
      },
    ],
    shippingInformation: "Ships in 3-5 business days",
    returnPolicy: "30 days return policy",
    warrantyInformation: "3 year warranty",
    minimumOrderQuantity: 18,
  },
  1: {
    ...apiProducts[1],
    description: "The Essence Mascara Lash Princess is a popular mascara.",
    reviews: [],
    shippingInformation: "Ships in 3-5 business days",
    returnPolicy: "No return policy",
    warrantyInformation: "1 week warranty",
  },
};

export const apiCategories = [
  {
    slug: "beauty",
    name: "Beauty",
    url: "https://dummyjson.com/products/category/beauty",
  },
  {
    slug: "mens-shirts",
    name: "Mens Shirts",
    url: "https://dummyjson.com/products/category/mens-shirts",
  },
  {
    slug: "sunglasses",
    name: "Sunglasses",
    url: "https://dummyjson.com/products/category/sunglasses",
  },
  {
    slug: "womens-dresses",
    name: "Womens Dresses",
    url: "https://dummyjson.com/products/category/womens-dresses",
  },
  {
    slug: "womens-watches",
    name: "Womens Watches",
    url: "https://dummyjson.com/products/category/womens-watches",
  },
];

let nextId = 1000;

/** Domain product for UI and pure logic tests. */
export function makeProduct(overrides: Partial<ProductSummary> = {}): ProductSummary {
  const id = overrides.id ?? nextId++;
  return {
    id,
    slug: "blue-black-check-shirt",
    sku: "MEN-FAS-BLU-083",
    title: "Blue & Black Check Shirt",
    brand: "Fashion Trends",
    category: "mens-shirts",
    price: 29.99,
    originalPrice: 35.43,
    discountPercent: 15,
    rating: 3.64,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp",
    image:
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    createdAt: "2025-10-22T19:25:21.258Z",
    stock: 38,
    availability: "in-stock",
    tags: ["clothing", "men's shirts"],
    ...overrides,
  };
}

/** Full PDP product (product 83) for UI and pure logic tests. */
export function makeProductDetail(overrides: Partial<Product> = {}): Product {
  return {
    ...makeProduct({ id: 83 }),
    description:
      "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern.",
    images: [1, 2, 3, 4].map((n) => `${CDN_83}/${n}.webp`),
    reviews: [
      {
        reviewerName: "Logan Lee",
        rating: 1,
        comment: "Waste of money!",
        date: "2025-04-30T09:41:02.053Z",
      },
      {
        reviewerName: "Zachary Lee",
        rating: 5,
        comment: "Very satisfied!",
        date: "2025-04-30T09:41:02.053Z",
      },
    ],
    details: {
      shipping: "Ships in 3-5 business days",
      returns: "30 days return policy",
      warranty: "3 year warranty",
    },
    ...overrides,
  };
}
