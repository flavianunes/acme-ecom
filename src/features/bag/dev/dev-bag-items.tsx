"use client";

import { useLayoutEffect } from "react";
import { createJSONStorage } from "zustand/middleware";

import type { BagItem } from "../model/bag";
import { useBagStore } from "../store/bag-store";

/** A dataset that was unmounted and is about to give the real bag back. */
let pendingRestore: {
  items: BagItem[];
  restore: () => void;
  timer: ReturnType<typeof setTimeout>;
} | null = null;

function restoreLater(items: BagItem[], restore: () => void) {
  pendingRestore = {
    items,
    restore,
    timer: setTimeout(() => {
      pendingRestore = null;
      restore();
    }),
  };
}

/**
 * Dev only: puts a stress-test dataset in the bag while it is mounted. Saving
 * is pointed at memory first, so the bag in localStorage is never
 * overwritten; on unmount (back to "Demo data", or leaving the page) saving
 * goes back to localStorage and the real bag is read again. Rendered before
 * `BagView`, so the swap happens before the page reconciles the bag.
 *
 * Strict Mode (`next dev`) unmounts and mounts again right away. Giving the
 * real bag back in between, then the dataset again, would replace the bag the
 * page already reconciled (once per visit) with an unreconciled copy and no
 * notice. So the real bag comes back a tick later, and mounting the same
 * dataset again in that tick keeps the one already in the store.
 */
export function DevBagItems({ items }: { items: BagItem[] }) {
  useLayoutEffect(() => {
    if (pendingRestore) {
      clearTimeout(pendingRestore.timer);
      const { items: pendingItems, restore } = pendingRestore;
      pendingRestore = null;
      if (pendingItems === items) return () => restoreLater(items, restore);
      restore();
    }

    const { persist } = useBagStore;
    const saved = persist.getOptions().storage;
    const memory = new Map<string, string>();
    persist.setOptions({
      storage: createJSONStorage(() => ({
        getItem: (name) => memory.get(name) ?? null,
        setItem: (name, value) => void memory.set(name, value),
        removeItem: (name) => void memory.delete(name),
      })),
    });
    useBagStore.setState({ items, changes: [] });

    const restore = () => {
      // Still saving to memory: any write before the switch back (even this
      // one) would put the dataset in localStorage.
      useBagStore.setState({ changes: [] });
      persist.setOptions({ storage: saved });
      void persist.rehydrate();
    };
    return () => restoreLater(items, restore);
  }, [items]);

  return null;
}
