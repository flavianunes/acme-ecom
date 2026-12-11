import { afterEach, describe, expect, it, vi } from "vitest";

import { getFashionCatalog } from "@/features/catalog/api/catalog-api";
import type { ProductSummary } from "@/features/catalog/model/product";

import { getCatalogSnapshot, toCatalogSnapshot } from "./catalog-snapshot";

vi.mock("@/features/catalog/api/catalog-api", () => ({ getFashionCatalog: vi.fn() }));

function product(overrides: Partial<ProductSummary>): ProductSummary {
  return {
    id: 83,
    slug: "blue-black-check-shirt",
    sku: "MEN-FAS-BLU-083",
    title: "Blue & Black Check Shirt",
    brand: null,
    category: "mens-shirts",
    price: 29.99,
    originalPrice: 35.43,
    discountPercent: 15,
    rating: 3.64,
    thumbnail: "https://cdn.dummyjson.com/thumb.webp",
    image: "https://cdn.dummyjson.com/1.webp",
    createdAt: "2025-10-22T19:25:21.258Z",
    stock: 38,
    availability: "in-stock",
    tags: [],
    ...overrides,
  };
}

const catalog = [
  product({}),
  product({ id: 185, price: 19.99, originalPrice: null, stock: 0 }),
];

describe("toCatalogSnapshot", () => {
  it("keeps only price, original price and stock, by product id", () => {
    expect(toCatalogSnapshot(catalog)).toEqual({
      83: { price: 29.99, originalPrice: 35.43, stock: 38 },
      185: { price: 19.99, originalPrice: null, stock: 0 },
    });
  });
});

describe("getCatalogSnapshot", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds the snapshot from the cached catalog", async () => {
    vi.mocked(getFashionCatalog).mockResolvedValue(catalog);

    expect(await getCatalogSnapshot()).toEqual({
      83: { price: 29.99, originalPrice: 35.43, stock: 38 },
      185: { price: 19.99, originalPrice: null, stock: 0 },
    });
  });

  it("returns null when the catalog cannot be loaded", async () => {
    vi.mocked(getFashionCatalog).mockRejectedValue(new Error("DummyJSON is down"));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await getCatalogSnapshot()).toBeNull();
    expect(error).toHaveBeenCalled();
  });
});
