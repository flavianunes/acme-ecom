"use client";

import { useLayoutEffect } from "react";
import { createJSONStorage } from "zustand/middleware";

import type { BagItem } from "../model/bag";
import { useBagStore } from "../store/bag-store";

/**
 * Dev only: puts a stress-test dataset in the bag while it is mounted. Saving
 * is pointed at memory first, so the bag in localStorage is never
 * overwritten; on unmount (back to "Demo data", or leaving the page) saving
 * goes back to localStorage and the real bag is read again. Rendered before
 * `BagView`, so the swap happens before the page reconciles the bag.
 */
export function DevBagItems({ items }: { items: BagItem[] }) {
  useLayoutEffect(() => {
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

    return () => {
      // Still saving to memory: any write before the switch back (even this
      // one) would put the dataset in localStorage.
      useBagStore.setState({ changes: [] });
      persist.setOptions({ storage: saved });
      void persist.rehydrate();
    };
  }, [items]);

  return null;
}
