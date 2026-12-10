import type { ProductSummary } from "@/features/catalog/model/product";

import { RELATED_PRODUCTS_LIMIT } from "./constants";

/**
 * "Você também pode gostar": other products of the same category, newest
 * first (the "Novidades" order), taken from the cached catalog.
 */
export function getRelatedProducts(
  catalog: readonly ProductSummary[],
  product: Pick<ProductSummary, "id" | "category">,
  limit = RELATED_PRODUCTS_LIMIT,
): ProductSummary[] {
  return (
    catalog
      .filter((item) => item.category === product.category && item.id !== product.id)
      // ISO dates compare correctly as strings.
      .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
  );
}
