import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import {
  addItem,
  type AddResult,
  type BagChange,
  type BagItem,
  type BagProduct,
  type CatalogSnapshot,
  clearBag,
  countItems,
  getSavingsCents,
  getSubtotalCents,
  parseBagItems,
  reconcileBag,
  removeItem,
  type UpdateQuantityResult,
  updateQuantity,
} from "../model/bag";
import { createSafeStorage } from "./safe-storage";

export const BAG_STORAGE_KEY = "acme-bag";
export const BAG_STORAGE_VERSION = 2;

type BagState = {
  items: BagItem[];
  /**
   * `false` once localStorage refuses a read or a write (private mode, full
   * quota): the bag keeps working in memory for this session only.
   */
  persistenceAvailable: boolean;
  /**
   * What the last reconciliation with the catalog changed, for the bag page
   * notice. Session state: not persisted. Removing a line drops its changes.
   */
  changes: BagChange[];
  add: (product: BagProduct, quantity?: number) => AddResult;
  remove: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => UpdateQuantityResult;
  clear: () => void;
  reconcile: (catalog: CatalogSnapshot) => BagChange[];
  dismissChanges: () => void;
};

/** The server has no localStorage; the bag only exists in the browser. */
const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

/**
 * Version 1 lines had no original price nor status. They come back as
 * available with `originalPrice: null`; the next reconciliation with the
 * catalog fills the price in. Unknown versions start empty.
 */
function migrateBag(persisted: unknown, version: number) {
  const items = (persisted as { items?: unknown } | undefined)?.items;
  if (version === BAG_STORAGE_VERSION) return { items };
  if (version === 1 && Array.isArray(items)) {
    return {
      items: items.map((item: unknown) =>
        typeof item === "object" && item !== null
          ? { originalPrice: null, status: "available", ...item }
          : item,
      ),
    };
  }
  return { items: [] };
}

/**
 * Whether localStorage still works. A module variable, not only store state:
 * `persist` hydrates inside `create()`, so a storage that fails on the very
 * first read reports it before `useBagStore` exists. `merge` reads it then;
 * later failures also go to the store directly.
 */
let storageAvailable = true;
let storeCreated = false;

function markStorageUnavailable() {
  storageAvailable = false;
  if (storeCreated) useBagStore.setState({ persistenceAvailable: false });
}

/**
 * Bag state, persisted in localStorage. The domain rules live in pure
 * functions (model/bag.ts); the store only applies them. Persisted data is
 * untrusted: anything invalid is dropped when the bag is restored.
 */
export const useBagStore = create<BagState>()(
  persist(
    (set, get) => ({
      items: [],
      persistenceAvailable: true,
      changes: [],
      add: (product, quantity = 1) => {
        const result = addItem(get().items, product, quantity);
        if (result.added > 0) set({ items: result.items });
        return result;
      },
      remove: (productId) =>
        set({
          items: removeItem(get().items, productId),
          changes: get().changes.filter((change) => change.productId !== productId),
        }),
      setQuantity: (productId, quantity) => {
        const result = updateQuantity(get().items, productId, quantity);
        set({ items: result.items });
        return result;
      },
      clear: () => set({ items: clearBag(), changes: [] }),
      reconcile: (catalog) => {
        const { items, changes } = reconcileBag(get().items, catalog);
        set({ items, changes });
        return changes;
      },
      dismissChanges: () => set({ changes: [] }),
    }),
    {
      name: BAG_STORAGE_KEY,
      version: BAG_STORAGE_VERSION,
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? serverStorage
          : createSafeStorage(() => window.localStorage, markStorageUnavailable),
      ),
      partialize: (state) => ({ items: state.items }),
      migrate: migrateBag,
      merge: (persisted, current) => ({
        ...current,
        items: parseBagItems((persisted as { items?: unknown } | undefined)?.items),
        persistenceAvailable: storageAvailable && current.persistenceAvailable,
      }),
    },
  ),
);
storeCreated = true;

export const selectBagCount = (state: BagState) => countItems(state.items);

export const selectQuantityOf = (productId: number) => (state: BagState) =>
  state.items.find((item) => item.productId === productId)?.quantity ?? 0;

export const selectSubtotalCents = (state: BagState) => getSubtotalCents(state.items);

export const selectSavingsCents = (state: BagState) => getSavingsCents(state.items);
