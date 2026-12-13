import { describe, expect, it } from "vitest";

import {
  addItem,
  type BagItem,
  type BagProduct,
  type CatalogSnapshot,
  clearBag,
  countItems,
  countSubtotalItems,
  getLineTotalCents,
  getSavingsCents,
  getSubtotalCents,
  parseBagItems,
  reconcileBag,
  removeItem,
  updateQuantity,
} from "./bag";

const shirt: BagProduct = {
  productId: 83,
  sku: "MEN-FAS-BLU-083",
  slug: "blue-black-check-shirt",
  title: "Blue & Black Check Shirt",
  price: 29.99,
  originalPrice: 35.43,
  image:
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
  stock: 3,
};

const watch: BagProduct = {
  ...shirt,
  productId: 193,
  sku: "WOM-FAS-WAT-193",
  slug: "watch",
  title: "Watch",
  price: 49.99,
  originalPrice: null,
  stock: 5,
};

function line(product: BagProduct, overrides: Partial<BagItem> = {}): BagItem {
  return { ...product, quantity: 1, status: "available", ...overrides };
}

describe("addItem", () => {
  it("adds a new available line with quantity 1", () => {
    expect(addItem([], shirt)).toEqual({ items: [line(shirt)], added: 1 });
  });

  it("increments an existing line instead of duplicating it", () => {
    const first = addItem([], shirt).items;
    const { items, added } = addItem(first, shirt);

    expect(added).toBe(1);
    expect(items).toEqual([line(shirt, { quantity: 2 })]);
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
    const items = Object.freeze([line(shirt)]);

    expect(() => addItem(items, shirt)).not.toThrow();
    expect(items[0]?.quantity).toBe(1);
  });
});

describe("removeItem", () => {
  it("removes the line and keeps the order of the others", () => {
    const third = { ...watch, productId: 7, sku: "TOP-BRD-BLU-007" };
    const items = [line(shirt), line(watch), line(third)];

    expect(removeItem(items, 193).map((item) => item.productId)).toEqual([83, 7]);
  });

  it("leaves the bag as it was for an id that is not in it", () => {
    const items = Object.freeze([line(shirt)]);

    expect(removeItem(items, 999)).toEqual([line(shirt)]);
    expect(items).toHaveLength(1);
  });
});

describe("updateQuantity", () => {
  const items = Object.freeze([
    line(shirt, { quantity: 1 }),
    line(watch, { quantity: 2 }),
  ]);

  it.each([
    { asked: 3, quantity: 3, reason: undefined },
    { asked: 0, quantity: 1, reason: "below-min" },
    { asked: -4, quantity: 1, reason: "below-min" },
    { asked: Number.NaN, quantity: 1, reason: "below-min" },
    { asked: 10, quantity: 3, reason: "stock-limit" },
    { asked: 2.7, quantity: 2, reason: undefined },
  ])("asked $asked, ends with $quantity", ({ asked, quantity, reason }) => {
    const result = updateQuantity(items, 83, asked);

    expect(result.quantity).toBe(quantity);
    expect(result.reason).toBe(reason);
    expect(result.items).toEqual([
      line(shirt, { quantity }),
      line(watch, { quantity: 2 }),
    ]);
  });

  it("does nothing for an id that is not in the bag", () => {
    expect(updateQuantity(items, 999, 2)).toEqual({
      items: [...items],
      quantity: 0,
      reason: "not-found",
    });
  });

  it.each(["sold-out", "unavailable"] as const)("does not change a %s line", (status) => {
    const bag = [line(shirt, { quantity: 2, status })];

    expect(updateQuantity(bag, 83, 1)).toEqual({
      items: bag,
      quantity: 2,
      reason: "unavailable",
    });
  });
});

describe("clearBag", () => {
  it("returns an empty bag", () => {
    expect(clearBag()).toEqual([]);
  });
});

describe("countItems", () => {
  it("sums the quantities", () => {
    expect(countItems([])).toBe(0);
    expect(countItems([line(shirt, { quantity: 2 }), line(watch, { quantity: 3 })])).toBe(
      5,
    );
  });
});

describe("countSubtotalItems", () => {
  it("counts only the units that go into the subtotal", () => {
    expect(
      countSubtotalItems([
        line(shirt, { quantity: 2 }),
        line(watch, { quantity: 3, status: "sold-out" }),
        line(watch, { productId: 99, quantity: 4, status: "unavailable" }),
      ]),
    ).toBe(2);
  });
});

describe("getLineTotalCents", () => {
  it("multiplies the unit price in cents by the quantity", () => {
    expect(getLineTotalCents(line(shirt, { quantity: 3 }))).toBe(8997);
    expect(getLineTotalCents(line(shirt, { price: 0.1, quantity: 3 }))).toBe(30);
  });
});

describe("getSubtotalCents", () => {
  it("sums unit price times quantity, in whole cents", () => {
    expect(getSubtotalCents([])).toBe(0);
    expect(getSubtotalCents([line(shirt, { quantity: 2 }), line(watch)])).toBe(10997);
  });

  it("does not drift like floating point does", () => {
    const tenCents = line({ ...watch, price: 0.1 });
    const twentyCents = line({ ...shirt, price: 0.2 });
    const thousandLines = Array.from({ length: 1000 }, (_, index) =>
      line({ ...watch, productId: index + 1, price: 0.1 }),
    );

    expect(getSubtotalCents([tenCents, twentyCents])).toBe(30);
    expect(getSubtotalCents(thousandLines)).toBe(10000);
  });

  it("handles extreme prices and quantities exactly", () => {
    const expensive = line({ ...shirt, price: 999999.99, stock: 999 }, { quantity: 999 });

    expect(getSubtotalCents([expensive])).toBe(99899999001);
  });

  it("leaves sold-out and unavailable lines out", () => {
    expect(
      getSubtotalCents([
        line(shirt, { quantity: 2 }),
        line(watch, { status: "sold-out" }),
        line({ ...watch, productId: 7 }, { status: "unavailable" }),
      ]),
    ).toBe(5998);
  });
});

describe("getSavingsCents", () => {
  it("sums (original price - price) times quantity", () => {
    expect(getSavingsCents([line(shirt, { quantity: 2 }), line(watch)])).toBe(1088);
  });

  it("is 0 when nothing is discounted", () => {
    expect(getSavingsCents([line(watch, { quantity: 4 })])).toBe(0);
  });

  it("never counts a negative saving", () => {
    expect(getSavingsCents([line({ ...shirt, originalPrice: 19.99 })])).toBe(0);
  });

  it("leaves sold-out and unavailable lines out", () => {
    expect(
      getSavingsCents([
        line(shirt),
        line({ ...shirt, productId: 7 }, { status: "sold-out" }),
        line({ ...shirt, productId: 8 }, { status: "unavailable" }),
      ]),
    ).toBe(544);
  });
});

describe("reconcileBag", () => {
  const catalog: CatalogSnapshot = {
    83: { price: 29.99, originalPrice: 35.43, stock: 3 },
    193: { price: 49.99, originalPrice: null, stock: 5 },
  };

  it("changes nothing when the catalog matches the bag", () => {
    const items = [line(shirt, { quantity: 2 }), line(watch)];

    expect(reconcileBag(items, catalog)).toEqual({ items, changes: [] });
  });

  it.each([
    { from: 29.99, to: 31.5 },
    { from: 29.99, to: 24.99 },
  ])("updates a price from $from to $to and reports it", ({ from, to }) => {
    const result = reconcileBag([line(shirt)], {
      83: { price: to, originalPrice: 35.43, stock: 3 },
    });

    expect(result.items).toEqual([line({ ...shirt, price: to })]);
    expect(result.changes).toEqual([
      { type: "price", productId: 83, title: shirt.title, from, to },
    ]);
  });

  it("fills the original price and stock without reporting them", () => {
    const migrated = line({ ...shirt, originalPrice: null, stock: 1 });

    expect(reconcileBag([migrated], catalog)).toEqual({
      items: [line(shirt)],
      changes: [],
    });
  });

  it("cuts the quantity to a lower stock and reports it", () => {
    const result = reconcileBag([line(watch, { quantity: 4 })], {
      193: { price: 49.99, originalPrice: null, stock: 2 },
    });

    expect(result.items).toEqual([line({ ...watch, stock: 2 }, { quantity: 2 })]);
    expect(result.changes).toEqual([
      { type: "quantity", productId: 193, title: watch.title, from: 4, to: 2 },
    ]);
  });

  it("marks a product that sold out, keeps its quantity and reports only that", () => {
    const result = reconcileBag([line(shirt, { quantity: 2 })], {
      83: { price: 35, originalPrice: null, stock: 0 },
    });

    expect(result.items).toEqual([
      line(
        { ...shirt, price: 35, originalPrice: null, stock: 0 },
        { quantity: 2, status: "sold-out" },
      ),
    ]);
    expect(result.changes).toEqual([
      { type: "sold-out", productId: 83, title: shirt.title },
    ]);
  });

  it("marks a product that left the catalog and reports it", () => {
    const result = reconcileBag(
      [line(shirt), line({ ...watch, productId: 404 })],
      catalog,
    );

    expect(result.items[1]).toEqual(
      line({ ...watch, productId: 404 }, { status: "unavailable" }),
    );
    expect(result.changes).toEqual([
      { type: "unavailable", productId: 404, title: watch.title },
    ]);
  });

  it("does not report a sold-out or missing product twice", () => {
    const items = [
      line({ ...shirt, stock: 0 }, { status: "sold-out" }),
      line({ ...watch, productId: 404 }, { status: "unavailable" }),
    ];

    expect(
      reconcileBag(items, { 83: { price: 29.99, originalPrice: 35.43, stock: 0 } })
        .changes,
    ).toEqual([]);
  });

  it("brings a product back when it is in stock again, within the new stock", () => {
    const items = [
      line({ ...shirt, stock: 0 }, { quantity: 3, status: "sold-out" }),
      line(watch, { status: "unavailable" }),
    ];
    const result = reconcileBag(items, {
      83: { price: 29.99, originalPrice: 35.43, stock: 2 },
      193: { price: 49.99, originalPrice: null, stock: 5 },
    });

    expect(result.items).toEqual([
      line({ ...shirt, stock: 2 }, { quantity: 2 }),
      line(watch),
    ]);
    expect(result.changes).toEqual([
      { type: "quantity", productId: 83, title: shirt.title, from: 3, to: 2 },
    ]);
  });

  it("reports nothing the second time it runs", () => {
    const changed: CatalogSnapshot = {
      83: { price: 27.5, originalPrice: 35.43, stock: 1 },
    };
    const first = reconcileBag([line(shirt, { quantity: 3 }), line(watch)], changed);

    expect(first.changes).toHaveLength(3);
    expect(reconcileBag(first.items, changed)).toEqual({
      items: first.items,
      changes: [],
    });
  });
});

describe("parseBagItems", () => {
  it("keeps valid lines and drops broken ones", () => {
    const valid = line(shirt);

    expect(
      parseBagItems([
        valid,
        { productId: "x" },
        null,
        { ...valid, quantity: 0 },
        { ...valid, status: "lost" },
      ]),
    ).toEqual([valid]);
  });

  it("returns an empty bag for anything that is not a list", () => {
    expect(parseBagItems(undefined)).toEqual([]);
    expect(parseBagItems("oops")).toEqual([]);
  });
});
