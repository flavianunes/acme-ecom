import { beforeEach, describe, expect, it } from "vitest";

import type { BagProduct } from "../model/bag";
import {
  BAG_STORAGE_KEY,
  selectBagCount,
  selectQuantityOf,
  useBagStore,
} from "./bag-store";

const shirt: BagProduct = {
  productId: 83,
  sku: "MEN-FAS-BLU-083",
  slug: "blue-black-check-shirt",
  title: "Blue & Black Check Shirt",
  price: 29.99,
  image:
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
  stock: 2,
};

function stored() {
  return JSON.parse(window.localStorage.getItem(BAG_STORAGE_KEY) ?? "null");
}

describe("useBagStore", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
    window.localStorage.clear();
  });

  it("adds through the domain rules and exposes count selectors", () => {
    const { add } = useBagStore.getState();

    expect(add(shirt).added).toBe(1);
    expect(add(shirt).added).toBe(1);
    expect(add(shirt)).toMatchObject({ added: 0, reason: "stock-limit" });

    const state = useBagStore.getState();
    expect(selectBagCount(state)).toBe(2);
    expect(selectQuantityOf(83)(state)).toBe(2);
    expect(selectQuantityOf(1)(state)).toBe(0);
  });

  it("persists only the items, with a version, under acme-bag", () => {
    useBagStore.getState().add(shirt);

    expect(stored()).toEqual({
      state: { items: [{ ...shirt, quantity: 1 }] },
      version: 1,
    });
  });

  it("restores the bag from localStorage", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ ...shirt, quantity: 2 }] }, version: 1 }),
    );

    await useBagStore.persist.rehydrate();

    expect(selectBagCount(useBagStore.getState())).toBe(2);
  });

  it("drops invalid persisted lines", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({
        state: {
          items: [
            { ...shirt, quantity: 1 },
            { productId: "hacked", quantity: 99 },
          ],
        },
        version: 1,
      }),
    );

    await useBagStore.persist.rehydrate();

    expect(useBagStore.getState().items).toEqual([{ ...shirt, quantity: 1 }]);
  });

  it("starts empty when the stored version is unknown or the JSON is broken", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ ...shirt, quantity: 1 }] }, version: 99 }),
    );
    await useBagStore.persist.rehydrate();
    expect(useBagStore.getState().items).toEqual([]);

    window.localStorage.setItem(BAG_STORAGE_KEY, "{not json");
    await useBagStore.persist.rehydrate().catch(() => {});
    expect(useBagStore.getState().items).toEqual([]);
  });
});
