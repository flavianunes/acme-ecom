"use client";

import { AddedToBagPopover } from "@/features/bag/components/added-to-bag-popover";
import { selectBagCount, useBagStore } from "@/features/bag/store/bag-store";
import { useHydrated } from "@/lib/use-hydrated";

import { BagLink } from "./bag-link";

/**
 * Bag link with the live count, and the "added to bag" popover under it.
 * The count only appears after hydration (the server cannot see
 * localStorage); changes from other tabs arrive through `BagSync`.
 */
export function BagLinkWithCount() {
  const hydrated = useHydrated();
  const count = useBagStore(selectBagCount);

  return (
    <AddedToBagPopover>
      <BagLink count={hydrated ? count : undefined} />
    </AddedToBagPopover>
  );
}
