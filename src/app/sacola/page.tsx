import type { Metadata } from "next";
import { Suspense } from "react";

import { BagSkeleton } from "@/features/bag/components/bag-skeleton";
import { BagView } from "@/features/bag/components/bag-view";
import { getCatalogSnapshot } from "@/features/bag/lib/catalog-snapshot";
import { getNewArrivals } from "@/features/bag/lib/new-arrivals";

export const metadata: Metadata = {
  title: "Sacola",
  // A bag is personal: there is nothing here for search engines.
  robots: { index: false, follow: true },
};

async function BagPageContent() {
  const [catalog, newArrivals] = await Promise.all([
    getCatalogSnapshot(),
    getNewArrivals(),
  ]);

  return <BagView catalog={catalog} newArrivals={newArrivals} />;
}

/**
 * The bag only exists in the browser (localStorage), so the page is a static
 * shell: the catalog snapshot (for reconciliation) and the "Novidades" row
 * come from the server cache, and the list itself renders on the client once
 * the saved bag is read.
 */
export default function BagPage() {
  return (
    <Suspense fallback={<BagSkeleton />}>
      <BagPageContent />
    </Suspense>
  );
}
