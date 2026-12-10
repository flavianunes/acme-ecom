import {
  buildProductPath,
  buildProductSegment,
  parseProductSegment,
} from "./product-url";
import type { ProductUrlParts } from "./product-url";

export type ProductRouteResolution =
  { kind: "ok" } | { kind: "redirect"; to: string } | { kind: "not-found" };

function decode(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Decides what the PDP does with the requested URL segment, given the product
 * found by its id (`null` when there is none). Lookup is by id only, so an
 * outdated slug or sku (or different casing) still finds the product and
 * redirects to the canonical URL.
 */
export function resolveProductRoute(
  segment: string,
  product: ProductUrlParts | null,
): ProductRouteResolution {
  const parsed = parseProductSegment(segment);
  if (!parsed || !product || parsed.id !== product.id) return { kind: "not-found" };

  if (decode(segment) === buildProductSegment(product)) return { kind: "ok" };
  return { kind: "redirect", to: buildProductPath(product) };
}
