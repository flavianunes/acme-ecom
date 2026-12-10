import { describe, expect, it } from "vitest";

import { normalizeText, slugify } from "./slugify";

describe("slugify", () => {
  it.each([
    ["Blue & Black Check Shirt", "blue-black-check-shirt"],
    ["Black Women's Gown", "black-women-s-gown"],
    ["  Vestido Ação  ", "vestido-acao"],
    ["iPhone 13 Pro", "iphone-13-pro"],
    ["&&&", ""],
  ])("%s → %s", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe("normalizeText", () => {
  it("strips diacritics, case and extra spaces", () => {
    expect(normalizeText("  Óculos   de SOL ")).toBe("oculos de sol");
  });
});
