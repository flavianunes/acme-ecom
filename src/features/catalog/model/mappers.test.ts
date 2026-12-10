import { describe, expect, it } from "vitest";

import { apiProducts } from "@/test/fixtures/products";

import {
  getAvailability,
  getOriginalPrice,
  toCategory,
  toProductSummary,
} from "./mappers";
import { apiProductListSchema } from "./schemas";

describe("getOriginalPrice", () => {
  it("rebuilds the original price from the discount", () => {
    expect(getOriginalPrice(29.99, 15.35)).toBe(35.43);
    expect(getOriginalPrice(80, 20)).toBe(100);
  });

  it("hides the original price when the discount is under 1%", () => {
    expect(getOriginalPrice(29.99, 0.62)).toBeNull();
    expect(getOriginalPrice(29.99, 0)).toBeNull();
  });

  it("ignores a 100% discount (division by zero)", () => {
    expect(getOriginalPrice(0, 100)).toBeNull();
  });
});

describe("getAvailability", () => {
  it.each([
    [0, "Out of Stock", "out-of-stock"],
    [0, "In Stock", "out-of-stock"],
    [4, "Low Stock", "low-stock"],
    [3, "In Stock", "low-stock"],
    [38, "In Stock", "in-stock"],
  ] as const)("stock %i / %s → %s", (stock, status, expected) => {
    expect(getAvailability(stock, status)).toBe(expected);
  });
});

describe("toProductSummary", () => {
  const [shirt, , gown, sunglasses] = apiProductListSchema.parse({
    products: apiProducts,
    total: 0,
    skip: 0,
    limit: 0,
  }).products;

  it("maps the raw product to the domain model", () => {
    expect(toProductSummary(shirt)).toEqual({
      id: 83,
      slug: "blue-black-check-shirt",
      sku: "MEN-FAS-BLU-083",
      title: "Blue & Black Check Shirt",
      brand: "Fashion Trends",
      category: "mens-shirts",
      price: 29.99,
      originalPrice: 35.43,
      discountPercent: 15,
      rating: 3.64,
      thumbnail: shirt.thumbnail,
      image:
        "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
      createdAt: "2025-10-22T19:25:21.258Z",
      stock: 38,
      availability: "in-stock",
      tags: ["clothing", "men's shirts"],
    });
  });

  it("falls back to the thumbnail when there are no images", () => {
    expect(toProductSummary({ ...shirt, images: [] }).image).toBe(shirt.thumbnail);
  });

  it("uses null when there is no brand", () => {
    expect(toProductSummary(gown).brand).toBeNull();
  });

  it("zeroes the displayed discount when there is no original price", () => {
    expect(toProductSummary(sunglasses)).toMatchObject({
      originalPrice: null,
      discountPercent: 0,
      availability: "low-stock",
    });
  });
});

describe("toCategory", () => {
  it("accepts only categories from the fashion allowlist", () => {
    expect(toCategory({ slug: "tops", name: "Tops" })).toEqual({
      slug: "tops",
      name: "Tops",
    });
    expect(toCategory({ slug: "beauty", name: "Beauty" })).toBeNull();
  });
});
