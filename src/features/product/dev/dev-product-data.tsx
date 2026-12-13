"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { ProductView } from "../components/product-view";
import { getProductBreadcrumb } from "../lib/product-breadcrumb";
import { DevProductDataToggle } from "./data-toggle";
import { DEV_PRODUCT_DATASETS, isDevProductDataset } from "./fixtures";

/**
 * Dev only: `?data=worst|empty|one` swaps the product for a stress-test
 * dataset. The URL is read here, in the browser, because the PDP must stay
 * fully static on the server (`ensureStatic = "navigation"` does not allow
 * reading `searchParams` there, not even in development). Without `?data=`
 * it shows `children`, the page rendered on the server.
 */
export function DevProductData({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  const data = useSearchParams().get("data");
  const dataset = isDevProductDataset(data) ? data : null;
  const fixture = dataset ? DEV_PRODUCT_DATASETS[dataset]() : null;

  return (
    <>
      {fixture ? (
        <ProductView
          product={fixture.product}
          breadcrumb={getProductBreadcrumb(fixture.product, fixture.categoryName)}
          related={fixture.related}
        />
      ) : (
        children
      )}
      <DevProductDataToggle path={path} current={dataset} />
    </>
  );
}
