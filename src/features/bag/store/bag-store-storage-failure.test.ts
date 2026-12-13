import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BagProduct } from "../model/bag";

const shirt: BagProduct = {
  productId: 83,
  sku: "MEN-FAS-BLU-083",
  slug: "blue-black-check-shirt",
  title: "Blue & Black Check Shirt",
  price: 29.99,
  originalPrice: 35.43,
  image:
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
  stock: 2,
};

/**
 * Once storage fails, the bag stays in memory for the whole session, so each
 * test loads a fresh store module.
 */
async function loadStore() {
  vi.resetModules();
  return import("./bag-store");
}

describe("useBagStore without localStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps working in memory when localStorage refuses writes", async () => {
    const { useBagStore, selectBagCount } = await loadStore();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    useBagStore.getState().add(shirt);
    useBagStore.getState().add(shirt);

    const state = useBagStore.getState();
    expect(state.persistenceAvailable).toBe(false);
    expect(selectBagCount(state)).toBe(2);
  });

  it("keeps working in memory when localStorage cannot even be opened", async () => {
    const { useBagStore } = await loadStore();
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    await useBagStore.persist.rehydrate();
    useBagStore.getState().add(shirt);

    const state = useBagStore.getState();
    expect(state.persistenceAvailable).toBe(false);
    expect(state.items).toEqual([{ ...shirt, quantity: 1, status: "available" }]);
  });

  it("reports a storage blocked from the first read, before the store exists", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    const { useBagStore } = await loadStore();
    useBagStore.getState().add(shirt);

    const state = useBagStore.getState();
    expect(useBagStore.persist.hasHydrated()).toBe(true);
    expect(state.persistenceAvailable).toBe(false);
    expect(state.items).toEqual([{ ...shirt, quantity: 1, status: "available" }]);
  });

  it("reports persistence as available while localStorage works", async () => {
    const { useBagStore } = await loadStore();

    useBagStore.getState().add(shirt);

    expect(useBagStore.getState().persistenceAvailable).toBe(true);
  });
});
