// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { listProducts } from "./list-products";
import { DEFAULT_CATALOG_QUERY } from "./search-params";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

describe("listProducts", () => {
  it("applies the query to the cached fashion catalog", async () => {
    const page = await listProducts({
      ...DEFAULT_CATALOG_QUERY,
      category: "womens-watches",
    });

    expect(page).toMatchObject({ total: 1, page: 1, pageCount: 1, hasMore: false });
    expect(page.items[0]?.title).toBe("Watch Gold for Women");
  });

  it("lists the newest products first by default", async () => {
    const page = await listProducts(DEFAULT_CATALOG_QUERY);

    expect(page.items.map((product) => product.id)).toEqual([83, 154, 177, 193]);
  });
});
