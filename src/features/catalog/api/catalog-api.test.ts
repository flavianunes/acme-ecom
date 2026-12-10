// @vitest-environment node
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { api } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";

import { getFashionCatalog, getFashionCategories } from "./catalog-api";

// `'use cache'` is a no-op string outside Next.js; the cache APIs need a stub.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

describe("getFashionCatalog", () => {
  it("asks for the whole catalog with only the fields the storefront uses", async () => {
    let url: URL | undefined;
    server.use(
      http.get(api("/products"), ({ request }) => {
        url = new URL(request.url);
        return HttpResponse.json({ products: [], total: 0, skip: 0, limit: 0 });
      }),
    );

    await getFashionCatalog();

    expect(url?.searchParams.get("limit")).toBe("0");
    expect(url?.searchParams.get("select")?.split(",")).toEqual(
      expect.arrayContaining(["sku", "images", "meta", "availabilityStatus"]),
    );
  });

  it("keeps only fashion categories and maps them to the domain model", async () => {
    const products = await getFashionCatalog();

    expect(products.map((product) => product.id)).toEqual([83, 177, 154, 193]);
    expect(products[0]).toMatchObject({
      slug: "blue-black-check-shirt",
      originalPrice: 35.43,
      image: expect.stringContaining("/1.webp"),
      createdAt: "2025-10-22T19:25:21.258Z",
    });
  });

  it("propagates API failures as typed errors", async () => {
    server.use(http.get(api("/products"), () => new HttpResponse(null, { status: 503 })));

    await expect(getFashionCatalog()).rejects.toMatchObject({
      kind: "http",
      status: 503,
    });
  });

  it("rejects a payload that breaks the contract", async () => {
    server.use(
      http.get(api("/products"), () =>
        HttpResponse.json({ products: [{ id: "83" }], total: 1, skip: 0, limit: 1 }),
      ),
    );

    await expect(getFashionCatalog()).rejects.toMatchObject({ kind: "contract" });
  });
});

describe("getFashionCategories", () => {
  it("keeps only fashion categories, in the API order", async () => {
    await expect(getFashionCategories()).resolves.toEqual([
      { slug: "mens-shirts", name: "Mens Shirts" },
      { slug: "sunglasses", name: "Sunglasses" },
      { slug: "womens-dresses", name: "Womens Dresses" },
      { slug: "womens-watches", name: "Womens Watches" },
    ]);
  });
});
