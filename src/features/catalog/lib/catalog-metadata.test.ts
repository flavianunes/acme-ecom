import { describe, expect, it } from "vitest";

import { FALLBACK_CATEGORIES } from "@/components/layout/navigation-categories";
import { SITE_URL } from "@/lib/site";

import { buildCatalogMetadata } from "./catalog-metadata";

describe("buildCatalogMetadata", () => {
  it("makes Novidades canonical at the root", () => {
    const metadata = buildCatalogMetadata({ category: null, q: "" }, FALLBACK_CATEGORIES);

    expect(metadata.title).toEqual({ absolute: "Novidades | Acme" });
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/`);
    expect(metadata.robots).toBeUndefined();
  });

  it("keeps only the category in a category's canonical URL", () => {
    const metadata = buildCatalogMetadata(
      { category: "tops", q: "" },
      FALLBACK_CATEGORIES,
    );

    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/?categoria=tops`);
    expect(metadata.description).toBe(
      "Tops na Acme, com o preço e a avaliação de cada produto.",
    );
  });

  it("shares the collection title on Open Graph", () => {
    const metadata = buildCatalogMetadata(
      { category: "tops", q: "" },
      FALLBACK_CATEGORIES,
    );

    expect(metadata.openGraph).toMatchObject({
      url: `${SITE_URL}/?categoria=tops`,
      title: "Tops | Acme",
      siteName: "Acme",
      locale: "pt_BR",
    });
  });

  it("keeps search results out of the index, without a canonical", () => {
    const metadata = buildCatalogMetadata(
      { category: null, q: "dress" },
      FALLBACK_CATEGORIES,
    );

    expect(metadata.title).toEqual({ absolute: "Busca: dress | Acme" });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates).toBeUndefined();
  });
});
