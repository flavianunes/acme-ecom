"use client";

import { useEffect } from "react";

import { BAG_STORAGE_KEY, useBagStore } from "../store/bag-store";

/**
 * Keeps the bag in step with other tabs: when one changes (or clears)
 * localStorage, this tab reloads it, and the header, the bag page and every
 * other subscriber update together. Mounted once, in the root layout.
 */
export function BagSync() {
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      // `key` is null when another tab calls localStorage.clear().
      if (event.key === BAG_STORAGE_KEY || event.key === null) {
        void useBagStore.persist.rehydrate();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
