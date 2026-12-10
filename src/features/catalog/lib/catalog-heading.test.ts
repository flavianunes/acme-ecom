import { describe, expect, it } from "vitest";

import { FALLBACK_CATEGORIES } from "@/components/layout/navigation-categories";

import { describeCatalog, productCountLabel } from "./catalog-heading";

describe("describeCatalog", () => {
  it("is Novidades without category or search", () => {
    expect(describeCatalog({ category: null, q: "" }, FALLBACK_CATEGORIES)).toEqual({
      eyebrow: "Coleção Acme",
      title: "Novidades",
      metaTitle: "Novidades",
    });
  });

  it("uses the category name", () => {
    expect(
      describeCatalog({ category: "womens-bags", q: "" }, FALLBACK_CATEGORIES),
    ).toEqual({
      eyebrow: "Categoria",
      title: "Womens Bags",
      metaTitle: "Womens Bags",
    });
  });

  it("puts the search first, even inside a category", () => {
    expect(
      describeCatalog({ category: "tops", q: "dress" }, FALLBACK_CATEGORIES),
    ).toEqual({
      eyebrow: "Busca",
      title: "“dress”",
      metaTitle: "Busca: dress",
    });
  });

  it("falls back to the slug for an unknown category name", () => {
    expect(describeCatalog({ category: "tops", q: "" }, []).title).toBe("tops");
  });
});

describe("productCountLabel", () => {
  it("handles singular and plural", () => {
    expect(productCountLabel(1)).toBe("1 produto");
    expect(productCountLabel(49)).toBe("49 produtos");
  });

  it("uses the Brazilian thousands separator", () => {
    expect(productCountLabel(1284)).toBe("1.284 produtos");
  });
});
