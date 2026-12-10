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
  const product = {
    title: "Blue & Black Check Shirt",
    price: 29.99,
    description:
      "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern. Made from high-quality fabric, it's suitable for both casual and semi-formal occasions.",
  };

  it("uses the product name as the title", () => {
    expect(buildProductMetadata(product).title).toBe("Blue & Black Check Shirt");
  });

  it("leads the description with name and price, within the limit", () => {
    const { description } = buildProductMetadata(product);

    expect(description).toMatch(
      /^Blue & Black Check Shirt por US\$\s29,99 na Acme\. The /,
    );
    expect(description.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX_LENGTH);
    expect(description.endsWith("…")).toBe(true);
  });

  it("works without an API description", () => {
    expect(buildProductMetadata({ ...product, description: "" }).description).toMatch(
      /^Blue & Black Check Shirt por US\$\s29,99 na Acme\.$/,
    );
  });
});
