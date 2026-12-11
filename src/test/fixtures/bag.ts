import type { BagItem } from "@/features/bag/model/bag";

/** Bag line for UI tests: product 83 (with a discount), 1 unit, available. */
export function makeBagItem(overrides: Partial<BagItem> = {}): BagItem {
  return {
    productId: 83,
    sku: "MEN-FAS-BLU-083",
    slug: "blue-black-check-shirt",
    title: "Blue & Black Check Shirt",
    price: 29.99,
    originalPrice: 35.43,
    image:
      "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
    quantity: 1,
    stock: 38,
    status: "available",
    ...overrides,
  };
}

/** A second line without a discount (product 180). */
export function makeDressItem(overrides: Partial<BagItem> = {}): BagItem {
  return makeBagItem({
    productId: 180,
    sku: "WOM-BRD-DRE-180",
    slug: "dress-pea",
    title: "Dress Pea",
    price: 49.99,
    originalPrice: null,
    image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
    stock: 6,
    ...overrides,
  });
}
