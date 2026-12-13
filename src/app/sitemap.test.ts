import { describe, expect, it, vi } from "vitest";

import { makeProduct } from "@/test/fixtures/products";
import { SITE_URL } from "@/lib/site";

import sitemap from "./sitemap";

const catalog = vi.hoisted(() => ({ products: [] as ReturnType<typeof makeProduct>[] }));

vi.mock("@/features/catalog/api/catalog-api", () => ({
  getFashionCatalog: async () => catalog.products,
}));

describe("sitemap", () => {
  it("lists the storefront, every category and every product at its canonical URL", async () => {
    catalog.products = [
      makeProduct(),
      makeProduct({ id: 180, slug: "dress-pea", sku: "WOM-BRD-DRE-180" }),
    ];

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls[0]).toBe(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/?categoria=tops`);
    expect(urls.filter((url) => url.includes("?categoria="))).toHaveLength(10);
    expect(urls).toContain(`${SITE_URL}/produto/dress-pea-180-wom-brd-dre-180`);
    expect(entries).toHaveLength(1 + 10 + 2);
  });

  it("adds each product photo for image search", async () => {
    catalog.products = [makeProduct()];

    const product = (await sitemap()).at(-1);

    expect(product?.images).toEqual([catalog.products[0].image]);
  });

  it("leaves sort, pages and searches out", async () => {
    catalog.products = [makeProduct()];

    const urls = (await sitemap()).map((entry) => entry.url).join(" ");

    expect(urls).not.toMatch(/ordem=|pagina=|[?&]q=/);
  });
});
