import { getFashionCatalog } from "@/features/catalog/api/catalog-api";
import type { ProductSummary } from "@/features/catalog/model/product";

import type { CatalogSnapshot } from "../model/bag";

/** Only what reconciliation needs, so the page sends the client a small payload. */
export function toCatalogSnapshot(products: readonly ProductSummary[]): CatalogSnapshot {
  return Object.fromEntries(
    products.map((product) => [
      product.id,
      {
        price: product.price,
        originalPrice: product.originalPrice,
        stock: product.stock,
      },
    ]),
  );
}

/**
 * Current prices and stock, from the cached catalog. `null` when the catalog
 * cannot be loaded: the bag then shows the prices it saved, with a notice.
 */
export async function getCatalogSnapshot(): Promise<CatalogSnapshot | null> {
  try {
    return toCatalogSnapshot(await getFashionCatalog());
  } catch (error) {
    console.error("Bag reconciliation skipped: the catalog failed to load", error);
    return null;
  }
}
