import { describe, expect, it } from "vitest";

import { sortOptionsFor } from "./constants";
import {
  catalogHref,
  DEFAULT_CATALOG_QUERY,
  parseCatalogQuery,
  toURLSearchParams,
  updateCatalogParams,
} from "./search-params";

describe("parseCatalogQuery", () => {
  it("returns the defaults for an empty URL (Novidades, newest first)", () => {
    expect(parseCatalogQuery({})).toEqual(DEFAULT_CATALOG_QUERY);
    expect(DEFAULT_CATALOG_QUERY.sort).toBe("mais-recentes");
  });

  it("reads every valid parameter", () => {
    expect(
      parseCatalogQuery({
        categoria: "tops",
        ordem: "menor-preco",
        q: "dress",
        pagina: "2",
      }),
    ).toEqual({ category: "tops", sort: "menor-preco", q: "dress", page: 2 });
  });

  it("defaults to relevance when there is a search term", () => {
    expect(parseCatalogQuery({ q: "shirt" }).sort).toBe("relevancia");
  });

  it("falls back to newest when relevance is asked without a search term", () => {
    expect(parseCatalogQuery({ ordem: "relevancia" }).sort).toBe("mais-recentes");
  });

  it.each([
    ["category outside the allowlist", { categoria: "beauty" }, { category: null }],
    ["unknown sort", { ordem: "aleatorio" }, { sort: "mais-recentes" }],
    ["non-numeric page", { pagina: "abc" }, { page: 1 }],
    ["zero page", { pagina: "0" }, { page: 1 }],
    ["fractional page", { pagina: "2.5" }, { page: 1 }],
  ])("falls back to the default for %s", (_, raw, expected) => {
    expect(parseCatalogQuery(raw)).toMatchObject(expected);
  });

  it("trims, collapses spaces and caps the search term", () => {
    expect(parseCatalogQuery({ q: "  blue    shirt " }).q).toBe("blue shirt");
    expect(parseCatalogQuery({ q: "x".repeat(150) }).q).toHaveLength(100);
  });

  it("uses the first value of a repeated parameter", () => {
    expect(parseCatalogQuery({ pagina: ["3", "1"] }).page).toBe(3);
    expect(parseCatalogQuery(new URLSearchParams("pagina=2&pagina=5")).page).toBe(2);
  });
});

describe("updateCatalogParams", () => {
  it("keeps parameters the storefront does not know", () => {
    const params = updateCatalogParams("utm_source=news&categoria=tops", {
      category: "sunglasses",
    });

    expect(params.toString()).toBe("utm_source=news&categoria=sunglasses");
  });

  it("resets to page 1 when category, sort or search changes", () => {
    const current = new URLSearchParams("categoria=tops&pagina=3");

    expect(updateCatalogParams(current, { sort: "menor-preco" }).has("pagina")).toBe(
      false,
    );
    expect(updateCatalogParams(current, { category: null }).has("pagina")).toBe(false);
    expect(updateCatalogParams(current, { q: "dress" }).has("pagina")).toBe(false);
  });

  it("sets the page and drops it when it is 1", () => {
    const current = new URLSearchParams("categoria=tops");

    expect(catalogHref(updateCatalogParams(current, { page: 2 }))).toBe(
      "/?categoria=tops&pagina=2",
    );
    expect(catalogHref(updateCatalogParams("pagina=2", { page: 1 }))).toBe("/");
  });

  it("removes default values from the URL, depending on the search term", () => {
    expect(updateCatalogParams("", { sort: "mais-recentes" }).toString()).toBe("");
    expect(updateCatalogParams("q=shirt", { sort: "relevancia" }).toString()).toBe(
      "q=shirt",
    );
    expect(updateCatalogParams("q=shirt", { sort: "mais-recentes" }).toString()).toBe(
      "q=shirt&ordem=mais-recentes",
    );
  });

  it("drops relevance when the search term is cleared", () => {
    expect(updateCatalogParams("q=shirt&ordem=relevancia", { q: "" }).toString()).toBe(
      "",
    );
  });

  it("removes the category and search when they are cleared", () => {
    expect(
      updateCatalogParams("categoria=tops&q=dress", {
        category: null,
        q: "  ",
      }).toString(),
    ).toBe("");
  });
});

describe("toURLSearchParams", () => {
  it("flattens Next.js searchParams, skipping undefined values", () => {
    expect(toURLSearchParams({ a: "1", b: ["2", "3"], c: undefined }).toString()).toBe(
      "a=1&b=2&b=3",
    );
  });
});

describe("sortOptionsFor", () => {
  it("offers relevance only when searching, first", () => {
    expect(sortOptionsFor("").map((option) => option.value)).toEqual([
      "mais-recentes",
      "menor-preco",
      "maior-preco",
      "melhor-avaliados",
    ]);
    expect(sortOptionsFor("shirt")[0]?.value).toBe("relevancia");
    expect(sortOptionsFor("shirt")).toHaveLength(5);
  });
});
