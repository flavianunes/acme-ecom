import { slugify } from "@/lib/slugify";

import { isFashionCategory } from "../lib/constants";
import type { Availability, Category, ProductSummary } from "./product";
import type { ApiProductSummary } from "./schemas";

/** Minimum discount for showing a struck-through original price. */
export const MIN_DISCOUNT_PERCENT = 1;

const LOW_STOCK_THRESHOLD = 5;

function roundCents(value: number) {
  return Math.round(value * 100) / 100;
}

/** `price` is already the selling price; the original price is rebuilt from the discount. */
export function getOriginalPrice(price: number, discountPercentage: number) {
  if (discountPercentage < MIN_DISCOUNT_PERCENT || discountPercentage >= 100) return null;
  return roundCents(price / (1 - discountPercentage / 100));
}

export function getAvailability(stock: number, status: string): Availability {
  if (stock <= 0) return "out-of-stock";
  if (status === "Low Stock" || stock <= LOW_STOCK_THRESHOLD) return "low-stock";
  return "in-stock";
}

export function toProductSummary(product: ApiProductSummary): ProductSummary {
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);

  return {
    id: product.id,
    slug: slugify(product.title) || "produto",
    sku: product.sku,
    title: product.title,
    brand: product.brand ?? null,
    category: product.category,
    price: product.price,
    originalPrice,
    discountPercent: originalPrice === null ? 0 : Math.round(product.discountPercentage),
    rating: product.rating,
    thumbnail: product.thumbnail,
    image: product.images[0] ?? product.thumbnail,
    createdAt: product.meta.createdAt,
    stock: product.stock,
    availability: getAvailability(product.stock, product.availabilityStatus),
    tags: product.tags,
  };
}

export function toCategory(category: { slug: string; name: string }): Category | null {
  if (!isFashionCategory(category.slug)) return null;
  return { slug: category.slug, name: category.name };
}
