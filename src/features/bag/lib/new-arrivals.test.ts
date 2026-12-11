import { afterEach, describe, expect, it, vi } from "vitest";

import { getFashionCatalog } from "@/features/catalog/api/catalog-api";
import { makeProduct } from "@/test/fixtures/products";

import { getNewArrivals, pickNewArrivals } from "./new-arrivals";

vi.mock("@/features/catalog/api/catalog-api", () => ({ getFashionCatalog: vi.fn() }));

const catalog = [
  makeProduct({ id: 1, createdAt: "2025-01-01T00:00:00.000Z" }),
  makeProduct({ id: 2, createdAt: "2025-05-01T00:00:00.000Z" }),
  makeProduct({ id: 3, createdAt: "2025-03-01T00:00:00.000Z" }),
  makeProduct({ id: 4, createdAt: "2025-12-01T00:00:00.000Z" }),
  makeProduct({ id: 5, createdAt: "2025-02-01T00:00:00.000Z" }),
];

describe("pickNewArrivals", () => {
  it("keeps the four most recent products, newest first", () => {
    expect(pickNewArrivals(catalog).map((product) => product.id)).toEqual([4, 2, 3, 5]);
  });

  it("does not change the catalog it receives", () => {
    pickNewArrivals(catalog);

    expect(catalog.map((product) => product.id)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("getNewArrivals", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reads the cached catalog", async () => {
    vi.mocked(getFashionCatalog).mockResolvedValue(catalog);

    expect((await getNewArrivals()).map((product) => product.id)).toEqual([4, 2, 3, 5]);
  });

  it("returns no products when the catalog cannot be loaded", async () => {
    vi.mocked(getFashionCatalog).mockRejectedValue(new Error("DummyJSON is down"));

    expect(await getNewArrivals()).toEqual([]);
  });
});
