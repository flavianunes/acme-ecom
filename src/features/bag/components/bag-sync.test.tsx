import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  BAG_STORAGE_KEY,
  BAG_STORAGE_VERSION,
  selectBagCount,
  useBagStore,
} from "../store/bag-store";
import { BagSync } from "./bag-sync";

const item = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: null,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 5,
  status: "available" as const,
};

async function storageEvent(key: string | null) {
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
    await Promise.resolve();
  });
}

describe("BagSync", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
    window.localStorage.clear();
  });

  it("reloads the bag when another tab changes it", async () => {
    render(<BagSync />);

    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({
        state: { items: [{ ...item, quantity: 3 }] },
        version: BAG_STORAGE_VERSION,
      }),
    );
    await storageEvent(BAG_STORAGE_KEY);

    expect(selectBagCount(useBagStore.getState())).toBe(3);
  });

  it("empties the bag when another tab clears the storage", async () => {
    useBagStore.setState({ items: [{ ...item, quantity: 2 }] });
    render(<BagSync />);

    window.localStorage.clear();
    await storageEvent(null);

    expect(useBagStore.getState().items).toEqual([]);
  });

  it("ignores changes to other keys", async () => {
    useBagStore.setState({ items: [{ ...item, quantity: 2 }] });
    render(<BagSync />);

    window.localStorage.setItem(BAG_STORAGE_KEY, "{}");
    await storageEvent("theme");

    expect(selectBagCount(useBagStore.getState())).toBe(2);
  });
});
