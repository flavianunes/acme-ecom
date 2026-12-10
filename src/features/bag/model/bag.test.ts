import { describe, expect, it } from "vitest";

import { addItem, countItems, parseBagItems, type BagItem, type BagProduct } from "./bag";

const shirt: BagProduct = {
  productId: 83,
  sku: "MEN-FAS-BLU-083",
  slug: "blue-black-check-shirt",
  title: "Blue & Black Check Shirt",
  price: 29.99,
  image:
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
  stock: 3,
};

const watch: BagProduct = { ...shirt, productId: 193, sku: "WOM-FAS-WAT-193", stock: 5 };

describe("addItem", () => {
  it("adds a new line with quantity 1", () => {
    expect(addItem([], shirt)).toEqual({ items: [{ ...shirt, quantity: 1 }], added: 1 });
  });

  it("increments an existing line instead of duplicating it", () => {
    const first = addItem([], shirt).items;
    const { items, added } = addItem(first, shirt);

    expect(added).toBe(1);
    expect(items).toEqual([{ ...shirt, quantity: 2 }]);
  });

  it("keeps the order of the other lines", () => {
    const items = addItem(addItem(addItem([], shirt).items, watch).items, shirt).items;

    expect(items.map((item) => [item.productId, item.quantity])).toEqual([
      [83, 2],
      [193, 1],
    ]);
  });

  it("never goes above the stock", () => {
    let items: BagItem[] = [];
    for (let i = 0; i < 3; i++) items = addItem(items, shirt).items;

    const result = addItem(items, shirt);

    expect(result).toEqual({ items, added: 0, reason: "stock-limit" });
  });

  it("caps a larger quantity at the stock", () => {
    expect(addItem([], shirt, 5)).toMatchObject({
      added: 3,
      reason: "stock-limit",
      items: [{ quantity: 3 }],
    });
  });

  it("refuses out-of-stock products", () => {
    expect(addItem([], { ...shirt, stock: 0 })).toEqual({
      items: [],
      added: 0,
      reason: "out-of-stock",
    });
  });

  it("does not mutate its input", () => {
    const items = Object.freeze([{ ...shirt, quantity: 1 }]);

    expect(() => addItem(items, shirt)).not.toThrow();
    expect(items[0]?.quantity).toBe(1);
  });
});

describe("countItems", () => {
  it("sums the quantities", () => {
    expect(countItems([])).toBe(0);
    expect(
      countItems([
        { ...shirt, quantity: 2 },
        { ...watch, quantity: 3 },
      ]),
    ).toBe(5);
  });
});

describe("parseBagItems", () => {
  it("keeps valid lines and drops broken ones", () => {
    const valid = { ...shirt, quantity: 1 };

    expect(
      parseBagItems([valid, { productId: "x" }, null, { ...valid, quantity: 0 }]),
    ).toEqual([valid]);
  });

  it("returns an empty bag for anything that is not a list", () => {
    expect(parseBagItems(undefined)).toEqual([]);
    expect(parseBagItems("oops")).toEqual([]);
  });
});
