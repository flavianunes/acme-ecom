import type { MetadataRoute } from "next";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";
import { absoluteUrl } from "@/lib/site";

/**
 * Everything is crawlable except the bag (personal, and `noindex`) and search
 * results (`?q=` anywhere in the query string), which only repeat products
 * the storefront and the sitemap already list.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/sacola", `/*?${SEARCH_PARAM.query}=`, `/*&${SEARCH_PARAM.query}=`],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
