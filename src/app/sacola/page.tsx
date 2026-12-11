import type { Metadata } from "next";
import { Suspense } from "react";

import { BagSkeleton } from "@/features/bag/components/bag-skeleton";
import { BagView } from "@/features/bag/components/bag-view";
import { DevBagDataToggle } from "@/features/bag/dev/data-toggle";
import { DevBagItems } from "@/features/bag/dev/dev-bag-items";
import { DEV_BAG_DATASETS, isDevBagDataset } from "@/features/bag/dev/fixtures";
import { getCatalogSnapshot } from "@/features/bag/lib/catalog-snapshot";
import { getNewArrivals } from "@/features/bag/lib/new-arrivals";

export const metadata: Metadata = {
  title: "Sacola",
  // A bag is personal: there is nothing here for search engines.
  robots: { index: false, follow: true },
};

async function BagPageContent({
  searchParams,
}: Pick<PageProps<"/sacola">, "searchParams">) {
  const [catalog, newArrivals] = await Promise.all([
    getCatalogSnapshot(),
    getNewArrivals(),
  ]);

  // Development only: `?data=worst|empty|one|sixty|sold-out|changed` puts a
  // stress-test bag in the store (see features/bag/dev) without touching the
  // saved one. The check is a build-time constant, so production never reads
  // `searchParams` and the page stays a static shell.
  const devData =
    process.env.NODE_ENV === "development" ? (await searchParams).data : undefined;
  const dataset = isDevBagDataset(devData) ? devData : null;
  const fixture = dataset ? DEV_BAG_DATASETS[dataset]() : null;

  return (
    <>
      {fixture ? <DevBagItems key={dataset} items={fixture.items} /> : null}
      {/* A new dataset is a new visit: reconciled again from scratch. */}
      <BagView
        key={`bag-${dataset ?? "saved"}`}
        catalog={fixture?.catalog ?? catalog}
        newArrivals={newArrivals}
      />
      {process.env.NODE_ENV === "development" ? (
        <DevBagDataToggle current={dataset} />
      ) : null}
    </>
  );
}

/**
 * The bag only exists in the browser (localStorage), so the page is a static
 * shell: the catalog snapshot (for reconciliation) and the "Novidades" row
 * come from the server cache, and the list itself renders on the client once
 * the saved bag is read.
 */
export default function BagPage({ searchParams }: PageProps<"/sacola">) {
  return (
    <Suspense fallback={<BagSkeleton />}>
      <BagPageContent searchParams={searchParams} />
    </Suspense>
  );
}
