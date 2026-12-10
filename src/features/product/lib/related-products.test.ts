import { describe, expect, it } from "vitest";

import { makeProduct } from "@/test/fixtures/products";

import { getRelatedProducts } from "./related-products";

describe("getRelatedProducts", () => {
  const current = makeProduct({ id: 83, category: "mens-shirts" });

  it("keeps other products of the same category, newest first", () => {
    const catalog = [
      current,
      makeProduct({
        id: 84,
        category: "mens-shirts",
        createdAt: "2025-01-01T00:00:00.000Z",
      }),
      makeProduct({
        id: 85,
        category: "mens-shirts",
        createdAt: "2025-06-01T00:00:00.000Z",
      }),
      makeProduct({
        id: 154,
        category: "sunglasses",
        createdAt: "2026-01-01T00:00:00.000Z",
      }),
    ];

    expect(getRelatedProducts(catalog, current).map((product) => product.id)).toEqual([
      85, 84,
    ]);
  });

  it("returns at most four products", () => {
    const catalog = [86, 87, 88, 89, 90].map((id) =>
      makeProduct({ id, category: "mens-shirts" }),
    );

    expect(getRelatedProducts(catalog, current)).toHaveLength(4);
  });

  it("returns an empty list when the category has nothing else", () => {
    expect(getRelatedProducts([current], current)).toEqual([]);
  });

  it("does not reorder the catalog it receives", () => {
    const catalog = [
      makeProduct({
        id: 84,
        category: "mens-shirts",
        createdAt: "2025-01-01T00:00:00.000Z",
      }),
      makeProduct({
        id: 85,
        category: "mens-shirts",
        createdAt: "2025-06-01T00:00:00.000Z",
      }),
    ];

    getRelatedProducts(catalog, current);

    expect(catalog.map((product) => product.id)).toEqual([84, 85]);
  });
});
