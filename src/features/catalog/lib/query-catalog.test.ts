import { describe, expect, it } from "vitest";

import { makeProduct } from "@/test/fixtures/products";

import type { CatalogQuery } from "../model/product";
import { countPages, queryCatalog, visibleCount } from "./query-catalog";
import { DEFAULT_CATALOG_QUERY } from "./search-params";

const query = (patch: Partial<CatalogQuery> = {}): CatalogQuery => ({
  ...DEFAULT_CATALOG_QUERY,
  ...patch,
});

const shirt = makeProduct({
  id: 1,
  title: "Blue & Black Check Shirt",
  brand: "Fashion Trends",
  category: "mens-shirts",
  price: 29.99,
  rating: 3.6,
  createdAt: "2025-10-22T00:00:00.000Z",
  tags: ["clothing", "men's shirts"],
});
const gown = makeProduct({
  id: 2,
  title: "Black Women's Gown",
  brand: null,
  category: "womens-dresses",
  price: 129.99,
  rating: 3.6,
  createdAt: "2025-01-09T00:00:00.000Z",
  tags: ["clothing", "gowns"],
});
const glasses = makeProduct({
  id: 3,
  title: "Óculos Clássico",
  brand: "Fashion Shades",
  category: "sunglasses",
  price: 24.99,
  rating: 4.4,
  createdAt: "2026-07-16T00:00:00.000Z",
  tags: ["eyewear", "sunglasses"],
});
const watch = makeProduct({
  id: 4,
  title: "Watch Gold for Women",
  brand: "Fashion Gold",
  category: "womens-watches",
  price: 799.99,
  rating: 4.2,
  createdAt: "2024-10-14T00:00:00.000Z",
  tags: ["watches", "women's watches"],
});

const catalog = [shirt, gown, glasses, watch];
const ids = (items: { id: number }[]) => items.map((item) => item.id);

describe("queryCatalog", () => {
  it("orders by newest first by default (Novidades)", () => {
    expect(ids(queryCatalog(catalog, query()).items)).toEqual([3, 1, 2, 4]);
  });

  it("filters by category", () => {
    const page = queryCatalog(catalog, query({ category: "womens-dresses" }));

    expect(ids(page.items)).toEqual([2]);
    expect(page.total).toBe(1);
  });

  describe("search", () => {
    it("matches title, brand and tags, ignoring case and diacritics", () => {
      expect(
        ids(queryCatalog(catalog, query({ q: "OCULOS", sort: "relevancia" })).items),
      ).toEqual([3]);
      expect(
        ids(
          queryCatalog(catalog, query({ q: "fashion gold", sort: "relevancia" })).items,
        ),
      ).toEqual([4]);
      expect(
        ids(queryCatalog(catalog, query({ q: "gowns", sort: "relevancia" })).items),
      ).toEqual([2]);
    });

    it("requires every term to match", () => {
      expect(
        queryCatalog(catalog, query({ q: "black gold", sort: "relevancia" })).total,
      ).toBe(0);
    });

    it("ranks title matches above brand or tag matches", () => {
      const watchByTag = makeProduct({
        id: 5,
        title: "Leather Strap",
        tags: ["watches"],
      });
      const page = queryCatalog(
        [watchByTag, watch],
        query({ q: "watch", sort: "relevancia" }),
      );

      expect(ids(page.items)).toEqual([4, 5]);
    });

    it("combines search with category", () => {
      const page = queryCatalog(
        catalog,
        query({ q: "black", category: "womens-dresses", sort: "relevancia" }),
      );

      expect(ids(page.items)).toEqual([2]);
    });
  });

  it.each([
    ["menor-preco", [3, 1, 2, 4]],
    ["maior-preco", [4, 2, 1, 3]],
    ["melhor-avaliados", [3, 4, 1, 2]],
  ] as const)("sorts by %s (ties keep the API order)", (sort, expected) => {
    expect(ids(queryCatalog(catalog, query({ sort })).items)).toEqual(expected);
  });

  describe("cumulative pages", () => {
    const many = Array.from({ length: 49 }, (_, index) => makeProduct({ id: index + 1 }));

    it("shows the first batch of 21 and reports more", () => {
      const page = queryCatalog(many, query());

      expect(page).toMatchObject({ total: 49, page: 1, pageCount: 3, hasMore: true });
      expect(page.items).toHaveLength(21);
    });

    it("adds 20 per page", () => {
      expect(queryCatalog(many, query({ page: 2 })).items).toHaveLength(41);

      const last = queryCatalog(many, query({ page: 3 }));
      expect(last.items).toHaveLength(49);
      expect(last.hasMore).toBe(false);
    });

    it("clamps a page past the end to the last page", () => {
      const page = queryCatalog(many, query({ page: 99 }));

      expect(page).toMatchObject({ page: 3, hasMore: false });
      expect(page.items).toHaveLength(49);
    });

    it("returns an empty first page when nothing matches", () => {
      expect(queryCatalog(many, query({ q: "nothing-matches", page: 2 }))).toEqual({
        items: [],
        total: 0,
        page: 1,
        pageCount: 0,
        hasMore: false,
      });
    });

    it("accepts custom batch sizes", () => {
      const page = queryCatalog(many, query({ page: 2 }), { first: 5, more: 5 });

      expect(page.items).toHaveLength(10);
      expect(page.pageCount).toBe(10);
    });
  });
});

describe("visibleCount / countPages", () => {
  it.each([
    [1, 21],
    [2, 41],
    [3, 61],
  ])("page %i shows %i products", (page, count) => {
    expect(visibleCount(page)).toBe(count);
  });

  it.each([
    [0, 0],
    [1, 1],
    [21, 1],
    [22, 2],
    [41, 2],
    [42, 3],
    [49, 3],
  ])("%i products need %i pages", (total, pages) => {
    expect(countPages(total)).toBe(pages);
  });
});
