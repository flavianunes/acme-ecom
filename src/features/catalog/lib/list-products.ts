import { getFashionCatalog } from "../api/catalog-api";
import type { CatalogPage, CatalogQuery } from "../model/product";
import { queryCatalog } from "./query-catalog";

/**
 * Single entry point from the UI to the listing. Today it reads the cached
 * catalog and applies the query in memory; switching to API pagination
 * (`limit`/`skip`) or to a search service changes neither the signature nor the UI.
 */
export async function listProducts(query: CatalogQuery): Promise<CatalogPage> {
  const catalog = await getFashionCatalog();
  return queryCatalog(catalog, query);
}
