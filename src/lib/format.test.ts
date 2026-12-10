import { describe, expect, it } from "vitest";

import { formatPrice, formatRating, ratingLabel } from "./format";

// Intl puts a non-breaking space between the symbol and the amount.
const normalize = (value: string) => value.replace(/\s/g, " ");

describe("formatPrice", () => {
  it.each([
    [9.99, "US$ 9,99"],
    [1299.5, "US$ 1.299,50"],
    [0, "US$ 0,00"],
  ])("%d → %s", (value, expected) => {
    expect(normalize(formatPrice(value))).toBe(expected);
  });
});

describe("formatRating", () => {
  it("uses one decimal place with a comma", () => {
    expect(formatRating(4.56)).toBe("4,6");
    expect(formatRating(4)).toBe("4,0");
  });

  it("builds the accessible label", () => {
    expect(ratingLabel(4.5)).toBe("Avaliação 4,5 de 5");
  });
});
