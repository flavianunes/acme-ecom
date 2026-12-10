import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

import {
  addItem,
  countItems,
  parseBagItems,
  type AddResult,
  type BagItem,
  type BagProduct,
} from "../model/bag";

export const BAG_STORAGE_KEY = "acme-bag";
export const BAG_STORAGE_VERSION = 1;

type BagState = {
  items: BagItem[];
  add: (product: BagProduct, quantity?: number) => AddResult;
};

/** The server has no localStorage; the bag only exists in the browser. */
const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

/**
 * Bag state, persisted in localStorage. The domain rules live in pure
 * functions (model/bag.ts); the store only applies them. Persisted data is
 * untrusted: anything invalid is dropped when the bag is restored.
 */
export const useBagStore = create<BagState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (product, quantity = 1) => {
        const result = addItem(get().items, product, quantity);
        if (result.added > 0) set({ items: result.items });
        return result;
      },
    }),
    {
      name: BAG_STORAGE_KEY,
      version: BAG_STORAGE_VERSION,
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? serverStorage : window.localStorage,
      ),
      partialize: (state) => ({ items: state.items }),
      // Future shape changes migrate here; unknown versions start empty.
      migrate: (persisted, version) =>
        version === BAG_STORAGE_VERSION
          ? (persisted as { items: unknown })
          : { items: [] },
      merge: (persisted, current) => ({
        ...current,
        items: parseBagItems((persisted as { items?: unknown } | undefined)?.items),
      }),
    },
  ),
);

export const selectBagCount = (state: BagState) => countItems(state.items);

export const selectQuantityOf = (productId: number) => (state: BagState) =>
  state.items.find((item) => item.productId === productId)?.quantity ?? 0;
