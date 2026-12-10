import { cacheLife, cacheTag } from "next/cache";

import { dummyJsonUrl } from "@/lib/dummyjson";
import { fetchJson } from "@/lib/http";

import {
  CATALOG_CACHE_TAG,
  isFashionCategory,
  PRODUCT_SUMMARY_FIELDS,
} from "../lib/constants";
import { toCategory, toProductSummary } from "../model/mappers";
import type { Category, ProductSummary } from "../model/product";
import { apiCategoryListSchema, apiProductListSchema } from "../model/schemas";

/**
 * Full fashion catalog (49 products) in a single cached request.
 *
 * DummyJSON cannot filter by several categories nor combine search with a
 * category; since the catalog is small, we fetch everything once (revalidated
 * hourly) and filter/sort/paginate in memory in `queryCatalog`.
 */
export async function getFashionCatalog(): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_CACHE_TAG);

  const url = dummyJsonUrl("/products", {
    limit: "0",
    select: PRODUCT_SUMMARY_FIELDS.join(","),
  });
  const { products } = await fetchJson(url, apiProductListSchema);

  return products
    .filter((product) => isFashionCategory(product.category))
    .map(toProductSummary);
}

/** Fashion categories, in the order the API returns them. */
export async function getFashionCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CATALOG_CACHE_TAG);

  const categories = await fetchJson(
    dummyJsonUrl("/products/categories"),
    apiCategoryListSchema,
  );

  return categories.map(toCategory).filter((category) => category !== null);
}
