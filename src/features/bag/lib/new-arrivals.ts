import { getFashionCatalog } from "@/features/catalog/api/catalog-api";
import type { ProductSummary } from "@/features/catalog/model/product";

export const NEW_ARRIVALS_LIMIT = 4;

/** The newest products (the storefront's "Novidades" order), for the empty bag. */
export function pickNewArrivals(
  catalog: readonly ProductSummary[],
  limit = NEW_ARRIVALS_LIMIT,
): ProductSummary[] {
  // ISO dates compare correctly as strings.
  return catalog
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

/**
 * "Novidades" from the cached catalog, or none when it cannot be loaded: the
 * empty bag then just hides the row. `getCatalogSnapshot` already logs the
 * failure, so it is not logged twice.
 */
export async function getNewArrivals(): Promise<ProductSummary[]> {
  try {
    return pickNewArrivals(await getFashionCatalog());
  } catch {
    return [];
  }
}
