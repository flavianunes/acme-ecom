import { describe, expect, it } from "vitest";

import { apiProductDetails } from "@/test/fixtures/products";

import { toProduct } from "./mappers";
import { apiProductSchema } from "./schemas";

const parse = (overrides: Record<string, unknown> = {}) =>
  apiProductSchema.parse({ ...apiProductDetails[83], ...overrides });

describe("apiProductSchema", () => {
  it("accepts the real payload and drops the reviewer e-mails", () => {
    const product = parse();

    expect(product.reviews).toHaveLength(3);
    expect(JSON.stringify(product)).not.toContain("@x.dummyjson.com");
  });

  it("defaults the optional content", () => {
    const product = parse({
      description: undefined,
      reviews: undefined,
      shippingInformation: undefined,
    });

    expect(product.description).toBe("");
    expect(product.reviews).toEqual([]);
    expect(product.shippingInformation).toBeUndefined();
  });

  it("rejects a review without a valid date", () => {
    expect(() =>
      parse({
        reviews: [{ rating: 4, comment: "Ok", date: "ontem", reviewerName: "Ana" }],
      }),
    ).toThrow();
  });
});

describe("toProduct", () => {
  it("maps the PDP content on top of the listing fields", () => {
    const product = toProduct(parse());

    expect(product).toMatchObject({
      id: 83,
      slug: "blue-black-check-shirt",
      originalPrice: 35.43,
      discountPercent: 15,
      availability: "in-stock",
      images: expect.arrayContaining([expect.stringContaining("/4.webp")]),
      details: {
        shipping: "Ships in 3-5 business days",
        returns: "30 days return policy",
        warranty: "3 year warranty",
      },
    });
    expect(product.images).toHaveLength(4);
    expect(product.reviews[0]).toEqual({
      reviewerName: "Logan Lee",
      rating: 1,
      comment: "Waste of money!",
      date: "2025-04-30T09:41:02.053Z",
    });
  });

  it("never carries a reviewer e-mail", () => {
    const product = toProduct(parse());

    for (const review of product.reviews)
      expect(review).not.toHaveProperty("reviewerEmail");
    expect(JSON.stringify(product)).not.toContain("@");
  });

  it("handles a product without brand", () => {
    expect(toProduct(parse({ brand: undefined })).brand).toBeNull();
  });

  it("falls back to the thumbnail when there are no images", () => {
    const product = toProduct(parse({ images: [] }));

    expect(product.images).toEqual([expect.stringContaining("/thumbnail.webp")]);
    expect(product.image).toBe(product.images[0]);
  });

  it("hides the original price when the discount is under 1%", () => {
    const product = toProduct(parse({ discountPercentage: 0.62 }));

    expect(product.originalPrice).toBeNull();
    expect(product.discountPercent).toBe(0);
  });

  it("turns blank details into null and trims text", () => {
    const product = toProduct(
      parse({
        description: "  Shirt.  ",
        shippingInformation: "   ",
        returnPolicy: undefined,
        reviews: [
          {
            rating: 3,
            comment: "  ",
            date: "2025-04-30T09:41:02.053Z",
            reviewerName: "Ana",
          },
        ],
      }),
    );

    expect(product.description).toBe("Shirt.");
    expect(product.details.shipping).toBeNull();
    expect(product.details.returns).toBeNull();
    expect(product.reviews[0].comment).toBe("");
  });
});
