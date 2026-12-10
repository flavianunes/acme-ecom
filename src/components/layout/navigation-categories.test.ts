// @vitest-environment node
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { api } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";

import { FALLBACK_CATEGORIES, getNavigationCategories } from "./navigation-categories";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

describe("getNavigationCategories", () => {
  it("uses the API categories when they load", async () => {
    await expect(getNavigationCategories()).resolves.toContainEqual({
      slug: "womens-dresses",
      name: "Womens Dresses",
    });
  });

  it("falls back to the local allowlist when the API fails", async () => {
    server.use(http.get(api("/products/categories"), () => HttpResponse.error()));

    await expect(getNavigationCategories()).resolves.toEqual(FALLBACK_CATEGORIES);
  });

  it("names the fallback categories like the API does", () => {
    expect(FALLBACK_CATEGORIES).toHaveLength(10);
    expect(FALLBACK_CATEGORIES).toContainEqual({
      slug: "womens-jewellery",
      name: "Womens Jewellery",
    });
  });
});
