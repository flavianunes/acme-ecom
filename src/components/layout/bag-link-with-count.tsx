"use client";

import { selectBagCount, useBagStore } from "@/features/bag/store/bag-store";
import { useHydrated } from "@/lib/use-hydrated";

import { BagLink } from "./bag-link";

/**
 * Bag link with the live count. The count only appears after hydration (the
 * server cannot see localStorage); changes from other tabs arrive through
 * `BagSync`.
 */
export function BagLinkWithCount() {
  const hydrated = useHydrated();
  const count = useBagStore(selectBagCount);

  return <BagLink count={hydrated ? count : undefined} />;
}
