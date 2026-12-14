"use client";

import { useEffect } from "react";

import { BAG_STORAGE_KEY, BAG_STORAGE_VERSION, useBagStore } from "../store/bag-store";

/**
 * Keeps the bag in step with other tabs: when one changes (or clears)
 * localStorage, this tab reloads it, and the header, the bag page and every
 * other subscriber update together. Mounted once, in the root layout.
 *
 * A bag saved by a tab still running another storage version is ignored:
 * reloading it would discard it and write an empty bag back, the other tab
 * would do the same, and the two would keep emptying each other's bag.
 */
export function BagSync() {
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      // `key` is null when another tab calls localStorage.clear().
      if (event.key !== BAG_STORAGE_KEY && event.key !== null) return;
      // `newValue` is null when the bag was removed: reload, it starts empty.
      if (
        event.newValue !== null &&
        savedVersion(event.newValue) !== BAG_STORAGE_VERSION
      ) {
        return;
      }
      void useBagStore.persist.rehydrate();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}

/** The storage version a saved bag was written with; `null` when unreadable. */
function savedVersion(value: string) {
  try {
    const version = (JSON.parse(value) as { version?: unknown } | null)?.version;
    return typeof version === "number" ? version : null;
  } catch {
    return null;
  }
}
