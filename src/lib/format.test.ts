import { describe, expect, it } from "vitest";

import {
  formatCount,
  formatDate,
  formatPrice,
  formatRating,
  ratingLabel,
} from "./format";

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

describe("formatCount", () => {
  it.each([
    [1, "1"],
    [999, "999"],
    [1043, "1.043"],
  ])("%d → %s", (value, expected) => {
    expect(formatCount(value)).toBe(expected);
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

describe("formatDate", () => {
  it("writes the date in full, in Portuguese, in UTC", () => {
    expect(formatDate("2025-04-30T09:41:02.053Z")).toBe("30 de abril de 2025");
    expect(formatDate("2025-12-31T23:59:59.000Z")).toBe("31 de dezembro de 2025");
  });
});
