import { cacheLife, cacheTag } from "next/cache";

import { CATALOG_CACHE_TAG, isFashionCategory } from "@/features/catalog/lib/constants";
import { dummyJsonUrl } from "@/lib/dummyjson";
import { fetchJson, isApiError } from "@/lib/http";

import { productCacheTag } from "../lib/constants";
import { toProduct } from "../model/mappers";
import type { Product } from "../model/product";
import { apiProductSchema } from "../model/schemas";

/**
 * Full product for the PDP, cached and revalidated hourly.
 *
 * Returns `null` when the product does not exist (404) or is outside the
 * fashion allowlist: both are "not found" for the store. Any other failure is
 * thrown as an `ApiError`. The 404 is handled here, inside the cache scope,
 * because errors that leave a `'use cache'` function lose their class and
 * `status`.
 */
export async function getProduct(id: number): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG, productCacheTag(id));

  if (!Number.isSafeInteger(id) || id <= 0) return null;

  try {
    const product = await fetchJson(dummyJsonUrl(`/products/${id}`), apiProductSchema);
    return isFashionCategory(product.category) ? toProduct(product) : null;
  } catch (error) {
    if (isApiError(error) && error.kind === "http" && error.status === 404) return null;
    throw error;
  }
}
