"use client";

import { useEffect } from "react";

import {
  BAG_STORAGE_KEY,
  selectBagCount,
  useBagStore,
} from "@/features/bag/store/bag-store";
import { useHydrated } from "@/lib/use-hydrated";

import { BagLink } from "./bag-link";

/**
 * Bag link with the live count. The count only appears after hydration (the
 * server cannot see localStorage) and follows changes made in other tabs.
 */
export function BagLinkWithCount() {
  const hydrated = useHydrated();
  const count = useBagStore(selectBagCount);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BAG_STORAGE_KEY) void useBagStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <BagLink count={hydrated ? count : undefined} />;
}
