import type { Availability } from "@/features/catalog/model/product";
import { absoluteUrl } from "@/lib/site";

import type { Product } from "../model/product";
import type { BreadcrumbItem } from "./product-breadcrumb";
import { buildProductPath } from "./product-url";

const SCHEMA_AVAILABILITY: Record<Availability, string> = {
  "in-stock": "https://schema.org/InStock",
  "low-stock": "https://schema.org/LimitedAvailability",
  "out-of-stock": "https://schema.org/OutOfStock",
};

type JsonLd = Record<string, unknown>;

/** ISO date-time → "2025-04-30" (what `datePublished` expects). */
function toDate(iso: string) {
  return iso.slice(0, 10);
}

/** schema.org `Product` with offer, aggregate rating and reviews. */
export function buildProductJsonLd(
  product: Product,
  { categoryName, origin }: { categoryName: string; origin?: string },
): JsonLd {
  const reviews = product.reviews.map((review) => ({
    "@type": "Review",
    author: { "@type": "Person", name: review.reviewerName },
    datePublished: toDate(review.date),
    ...(review.comment ? { reviewBody: review.comment } : {}),
    reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 },
  }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    ...(product.description ? { description: product.description } : {}),
    image: product.images,
    sku: product.sku,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    category: categoryName,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      availability: SCHEMA_AVAILABILITY[product.availability],
      itemCondition: "https://schema.org/NewCondition",
      url: absoluteUrl(buildProductPath(product), origin),
    },
    // 0 means "not rated yet" in DummyJSON, and Google rejects a rating
    // without reviews behind it.
    ...(product.rating > 0 && reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            bestRating: 5,
            reviewCount: reviews.length,
          },
        }
      : {}),
    ...(reviews.length > 0 ? { review: reviews } : {}),
  };
}

/** schema.org `BreadcrumbList` from the same items as the visible breadcrumb. */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], origin?: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href, origin),
    })),
  };
}

/**
 * JSON for a `<script type="application/ld+json">`. `<` is escaped so text
 * from the API (e.g. "</script>") cannot close the tag and inject markup.
 */
export function serializeJsonLd(data: JsonLd) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
