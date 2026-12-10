import type { Metadata } from "next";
import { Suspense } from "react";

import { getNavigationCategories } from "@/components/layout/navigation-categories";
import { StorefrontSkeleton } from "@/features/catalog/components/product-grid-skeleton";
import { StorefrontView } from "@/features/catalog/components/storefront";
import { DevDataToggle } from "@/features/catalog/dev/data-toggle";
import { DEV_DATASETS, isDevDataset } from "@/features/catalog/dev/fixtures";
import { describeCatalog } from "@/features/catalog/lib/catalog-heading";
import { listProducts } from "@/features/catalog/lib/list-products";
import { queryCatalog } from "@/features/catalog/lib/query-catalog";
import {
  parseCatalogQuery,
  toURLSearchParams,
} from "@/features/catalog/lib/search-params";

export async function generateMetadata({
  searchParams,
}: PageProps<"/">): Promise<Metadata> {
  const [query, categories] = await Promise.all([
    searchParams.then(parseCatalogQuery),
    getNavigationCategories(),
  ]);
  return {
    // The layout's "%s | Acme" template only applies to child segments.
    title: { absolute: `${describeCatalog(query, categories).metaTitle} | Acme` },
    // Search results are endless variations of the same products.
    robots: query.q ? { index: false, follow: true } : undefined,
  };
}

async function Storefront({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = toURLSearchParams(await searchParams);
  const query = parseCatalogQuery(params);

  // Development only: `?data=worst|empty|one|huge` swaps the catalog for a
  // stress-test dataset at the data boundary (see features/catalog/dev).
  const devData = process.env.NODE_ENV === "development" ? params.get("data") : null;
  const dataset = isDevDataset(devData) ? devData : null;

  const [page, categories] = await Promise.all([
    dataset ? queryCatalog(DEV_DATASETS[dataset](), query) : listProducts(query),
    getNavigationCategories(),
  ]);

  return (
    <>
      <StorefrontView
        query={query}
        page={page}
        categories={categories}
        search={params.toString()}
      />
      {process.env.NODE_ENV === "development" ? (
        <DevDataToggle current={dataset} />
      ) : null}
    </>
  );
}

/**
 * The storefront depends on the URL (`searchParams`), so it renders per
 * request inside Suspense; the products come from the cached catalog, and the
 * skeleton is part of the static shell.
 */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<StorefrontSkeleton />}>
      <Storefront searchParams={searchParams} />
    </Suspense>
  );
}
