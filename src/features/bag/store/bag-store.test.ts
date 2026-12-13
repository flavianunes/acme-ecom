import { beforeEach, describe, expect, it } from "vitest";

import type { BagItem, BagProduct } from "../model/bag";
import {
  BAG_STORAGE_KEY,
  selectBagCount,
  selectQuantityOf,
  selectSavingsCents,
  selectSubtotalCents,
  useBagStore,
} from "./bag-store";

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

const dress: BagProduct = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: null,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 6,
};

function line(product: BagProduct, quantity = 1): BagItem {
  return { ...product, quantity, status: "available" };
}

function stored() {
  return JSON.parse(window.localStorage.getItem(BAG_STORAGE_KEY) ?? "null");
}

describe("useBagStore", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [], persistenceAvailable: true, changes: [] });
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

  it("changes quantities, removes and clears through the domain rules", () => {
    useBagStore.setState({ items: [line(shirt), line(dress)] });
    const { setQuantity, remove, clear } = useBagStore.getState();

    expect(setQuantity(180, 3)).toMatchObject({ quantity: 3 });
    expect(setQuantity(83, 5)).toMatchObject({ quantity: 2, reason: "stock-limit" });
    expect(selectSubtotalCents(useBagStore.getState())).toBe(20995);
    expect(selectSavingsCents(useBagStore.getState())).toBe(1088);

    remove(83);
    expect(useBagStore.getState().items).toEqual([line(dress, 3)]);

    clear();
    expect(useBagStore.getState().items).toEqual([]);
    expect(stored().state.items).toEqual([]);
  });

  it("reconciles with the catalog and returns what changed", () => {
    useBagStore.setState({ items: [line(shirt, 2), line(dress)] });

    const changes = useBagStore.getState().reconcile({
      83: { price: 29.99, originalPrice: 35.43, stock: 1 },
    });

    expect(changes.map((change) => change.type)).toEqual(["quantity", "unavailable"]);
    expect(useBagStore.getState().items.map((item) => item.status)).toEqual([
      "available",
      "unavailable",
    ]);
    expect(selectSubtotalCents(useBagStore.getState())).toBe(2999);
    expect(useBagStore.getState().changes).toEqual(changes);
  });

  it("keeps the last changes until they are dismissed, or their line removed", () => {
    useBagStore.setState({ items: [line(shirt, 2), line(dress)] });
    const { reconcile, remove, dismissChanges, clear } = useBagStore.getState();

    reconcile({ 83: { price: 19.99, originalPrice: 35.43, stock: 1 } });
    expect(useBagStore.getState().changes.map((change) => change.productId)).toEqual([
      83, 83, 180,
    ]);

    remove(180);
    expect(useBagStore.getState().changes.map((change) => change.type)).toEqual([
      "price",
      "quantity",
    ]);

    dismissChanges();
    expect(useBagStore.getState().changes).toEqual([]);

    reconcile({ 83: { price: 29.99, originalPrice: 35.43, stock: 1 } });
    clear();
    expect(useBagStore.getState().changes).toEqual([]);
  });

  it("persists only the items, with version 2, under acme-bag", () => {
    useBagStore.setState({ changes: [{ type: "sold-out", productId: 1, title: "X" }] });
    useBagStore.getState().add(shirt);

    expect(stored()).toEqual({ state: { items: [line(shirt)] }, version: 2 });
  });

  it("restores the bag from localStorage", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { items: [line(shirt, 2)] }, version: 2 }),
    );

    await useBagStore.persist.rehydrate();

    expect(selectBagCount(useBagStore.getState())).toBe(2);
  });

  it("migrates a version 1 bag without losing its lines", async () => {
    const { originalPrice: _, ...v1Shirt } = shirt;
    const { originalPrice: __, ...v1Dress } = dress;
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({
        state: {
          items: [
            { ...v1Shirt, quantity: 2 },
            { ...v1Dress, quantity: 1 },
          ],
        },
        version: 1,
      }),
    );

    await useBagStore.persist.rehydrate();

    expect(useBagStore.getState().items).toEqual([
      { ...shirt, originalPrice: null, quantity: 2, status: "available" },
      { ...dress, quantity: 1, status: "available" },
    ]);
  });

  it("drops invalid persisted lines", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({
        state: { items: [line(shirt), { productId: "hacked", quantity: 99 }] },
        version: 2,
      }),
    );

    await useBagStore.persist.rehydrate();

    expect(useBagStore.getState().items).toEqual([line(shirt)]);
  });

  it("starts empty when the stored version is unknown or the JSON is broken", async () => {
    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { items: [line(shirt)] }, version: 99 }),
    );
    await useBagStore.persist.rehydrate();
    expect(useBagStore.getState().items).toEqual([]);

    window.localStorage.setItem(BAG_STORAGE_KEY, "{not json");
    await useBagStore.persist.rehydrate().catch(() => {});
    expect(useBagStore.getState().items).toEqual([]);
  });
});
