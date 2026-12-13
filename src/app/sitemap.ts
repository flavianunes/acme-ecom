import type { MetadataRoute } from "next";

import { getFashionCatalog } from "@/features/catalog/api/catalog-api";
import { FASHION_CATEGORIES, SEARCH_PARAM } from "@/features/catalog/lib/constants";
import { buildProductPath } from "@/features/product/lib/product-url";
import { absoluteUrl } from "@/lib/site";

/**
 * The storefront, one entry per category and every product at its canonical
 * URL, with its photo (image sitemap). The catalog read is cached, so the
 * sitemap is prerendered and follows the catalog's revalidation. Sort,
 * pages and searches are left out: they repeat the same products.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getFashionCatalog();

  return [
    { url: absoluteUrl("/") },
    ...FASHION_CATEGORIES.map((category) => ({
      url: absoluteUrl(`/?${SEARCH_PARAM.category}=${category}`),
    })),
    ...catalog.map((product) => ({
      url: absoluteUrl(buildProductPath(product)),
      images: [product.image],
    })),
  ];
}
