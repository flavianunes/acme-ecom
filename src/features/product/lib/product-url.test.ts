import { describe, expect, it } from "vitest";

import {
  buildProductPath,
  buildProductSegment,
  parseProductSegment,
} from "./product-url";

const parts = { slug: "blue-black-check-shirt", id: 83, sku: "MEN-FAS-BLU-083" };

describe("buildProductPath", () => {
  it("builds the canonical URL with slug, id and lowercase sku", () => {
    expect(buildProductPath(parts)).toBe(
      "/produto/blue-black-check-shirt-83-men-fas-blu-083",
    );
  });
});

describe("parseProductSegment", () => {
  it("round-trips with buildProductSegment", () => {
    expect(parseProductSegment(buildProductSegment(parts))).toEqual({
      ...parts,
      sku: "men-fas-blu-083",
    });
  });

  it("accepts a slug ending in a number without confusing it with the id", () => {
    expect(parseProductSegment("iphone-13-pro-max-121-smp-app-iph-121")).toEqual({
      slug: "iphone-13-pro-max",
      id: 121,
      sku: "smp-app-iph-121",
    });
  });

  it("normalizes case and decodes the segment", () => {
    expect(parseProductSegment("Blue-Black-83-MEN-FAS-BLU-083")).toMatchObject({
      id: 83,
    });
    expect(parseProductSegment("camisa%2Dazul-83-men-fas-blu-083")).toMatchObject({
      slug: "camisa-azul",
    });
  });

  it.each([
    ["missing sku", "blue-black-check-shirt-83"],
    ["missing slug", "83-men-fas-blu-083"],
    ["malformed sku", "blue-83-men-fas-blu-83"],
    ["zero id", "blue-0-men-fas-blu-083"],
    ["invalid encoding", "blue-%E0%A4%A-83-men-fas-blu-083"],
  ])("returns null for an invalid segment (%s)", (_, segment) => {
    expect(parseProductSegment(segment)).toBeNull();
  });
});
