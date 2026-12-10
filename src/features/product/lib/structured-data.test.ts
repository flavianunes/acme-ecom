import { describe, expect, it } from "vitest";

import { makeProductDetail } from "@/test/fixtures/products";

import { getProductBreadcrumb } from "./product-breadcrumb";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
} from "./structured-data";

const origin = "https://acme.test";
const options = { categoryName: "Mens Shirts", origin };

describe("buildProductJsonLd", () => {
  it("describes the product, its offer, rating and reviews", () => {
    const jsonLd = buildProductJsonLd(makeProductDetail(), options);

    expect(jsonLd).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Blue & Black Check Shirt",
      sku: "MEN-FAS-BLU-083",
      brand: { "@type": "Brand", name: "Fashion Trends" },
      category: "Mens Shirts",
      image: expect.arrayContaining([expect.stringContaining("/1.webp")]),
      offers: {
        "@type": "Offer",
        price: 29.99,
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://acme.test/produto/blue-black-check-shirt-83-men-fas-blu-083",
      },
      aggregateRating: { ratingValue: 3.64, bestRating: 5, reviewCount: 2 },
    });
    expect(jsonLd.review).toEqual([
      expect.objectContaining({
        author: { "@type": "Person", name: "Logan Lee" },
        datePublished: "2025-04-30",
        reviewBody: "Waste of money!",
        reviewRating: { "@type": "Rating", ratingValue: 1, bestRating: 5 },
      }),
      expect.anything(),
    ]);
  });

  it.each([
    ["in-stock", "https://schema.org/InStock"],
    ["low-stock", "https://schema.org/LimitedAvailability"],
    ["out-of-stock", "https://schema.org/OutOfStock"],
  ] as const)("maps %s to %s", (availability, expected) => {
    const jsonLd = buildProductJsonLd(makeProductDetail({ availability }), options);

    expect(jsonLd.offers).toMatchObject({ availability: expected });
  });

  it("leaves out brand, rating and reviews when there are none", () => {
    const jsonLd = buildProductJsonLd(
      makeProductDetail({ brand: null, reviews: [], description: "" }),
      options,
    );

    expect(jsonLd).not.toHaveProperty("brand");
    expect(jsonLd).not.toHaveProperty("aggregateRating");
    expect(jsonLd).not.toHaveProperty("review");
    expect(jsonLd).not.toHaveProperty("description");
  });

  it("leaves out the body of a review without comment", () => {
    const jsonLd = buildProductJsonLd(
      makeProductDetail({
        reviews: [
          {
            reviewerName: "Ana",
            rating: 4,
            comment: "",
            date: "2025-04-30T09:41:02.053Z",
          },
        ],
      }),
      options,
    );

    expect((jsonLd.review as object[])[0]).not.toHaveProperty("reviewBody");
  });
});

describe("buildBreadcrumbJsonLd", () => {
  it("lists home › category › product with absolute URLs", () => {
    const items = getProductBreadcrumb(makeProductDetail(), "Mens Shirts");

    expect(buildBreadcrumbJsonLd(items, origin)).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: "https://acme.test/" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Mens Shirts",
          item: "https://acme.test/?categoria=mens-shirts",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Blue & Black Check Shirt",
          item: "https://acme.test/produto/blue-black-check-shirt-83-men-fas-blu-083",
        },
      ],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so API text cannot close the script tag", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });

    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
