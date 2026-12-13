import { describe, expect, it } from "vitest";

import { META_DESCRIPTION_MAX_LENGTH } from "./constants";
import { buildProductMetadata, truncateText } from "./product-metadata";

describe("truncateText", () => {
  it("keeps text that already fits", () => {
    expect(truncateText("Camisa xadrez.", 20)).toBe("Camisa xadrez.");
  });

  it("cuts at a word boundary and ends with an ellipsis", () => {
    expect(truncateText("Camisa xadrez azul e preta", 16)).toBe("Camisa xadrez…");
  });

  it("drops trailing punctuation before the ellipsis", () => {
    expect(truncateText("Camisa, xadrez, azul e preta", 16)).toBe("Camisa, xadrez…");
  });

  it("cuts inside a single long word", () => {
    expect(truncateText("a".repeat(30), 10)).toBe(`${"a".repeat(9)}…`);
  });

  it("collapses whitespace", () => {
    expect(truncateText("  Camisa \n  xadrez  ", 20)).toBe("Camisa xadrez");
  });
});

describe("buildProductMetadata", () => {
  const url = "https://acme.example/produto/blue-black-check-shirt-83-men-fas-blu-083";
  const photo =
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp";
  const product = {
    title: "Blue & Black Check Shirt",
    price: 29.99,
    description:
      "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern. Made from high-quality fabric, it's suitable for both casual and semi-formal occasions.",
    images: [photo, `${photo.slice(0, -6)}2.webp`],
  };

  it("uses the product name as the title", () => {
    expect(buildProductMetadata(product, url).title).toBe("Blue & Black Check Shirt");
  });

  it("leads the description with name and price, within the limit", () => {
    const description = String(buildProductMetadata(product, url).description);

    expect(description).toMatch(
      /^Blue & Black Check Shirt por US\$\s29,99 na Acme\. The /,
    );
    expect(description.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX_LENGTH);
    expect(description.endsWith("…")).toBe(true);
  });

  it("works without an API description", () => {
    expect(
      buildProductMetadata({ ...product, description: "" }, url).description,
    ).toMatch(/^Blue & Black Check Shirt por US\$\s29,99 na Acme\.$/);
  });

  it("points the canonical link and the share preview at the product URL", () => {
    const metadata = buildProductMetadata(product, url);

    expect(metadata.alternates?.canonical).toBe(url);
    expect(metadata.openGraph).toMatchObject({
      url,
      siteName: "Acme",
      locale: "pt_BR",
      title: "Blue & Black Check Shirt",
      description: metadata.description,
    });
  });

  it("previews the first photo on Open Graph and X", () => {
    const metadata = buildProductMetadata(product, url);
    const image = { url: photo, alt: "Blue & Black Check Shirt" };

    expect(metadata.openGraph?.images).toEqual([image]);
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [image],
    });
  });

  it("tags the price for link previews", () => {
    expect(buildProductMetadata(product, url).other).toEqual({
      "product:price:amount": "29.99",
      "product:price:currency": "USD",
    });
  });
});
