import { describe, expect, it } from "vitest";

import { describeChange, formatCents, itemsLabel } from "./bag-copy";

const title = "Blue & Black Check Shirt";

describe("itemsLabel", () => {
  it("uses the singular for one unit and the plural otherwise", () => {
    expect(itemsLabel(1)).toBe("1 item");
    expect(itemsLabel(0)).toBe("0 itens");
    expect(itemsLabel(3)).toBe("3 itens");
  });

  it("groups thousands", () => {
    expect(itemsLabel(1012)).toBe("1.012 itens");
  });
});

describe("formatCents", () => {
  it("formats whole cents as dollars", () => {
    expect(formatCents(2999)).toMatch(/^US\$\s29,99$/);
    expect(formatCents(0)).toMatch(/^US\$\s0,00$/);
  });
});

describe("describeChange", () => {
  it("tells the old and the new price", () => {
    expect(
      describeChange({ type: "price", productId: 83, title, from: 24.99, to: 29.99 }),
    ).toMatch(
      /^O preço de Blue & Black Check Shirt mudou de US\$\s24,99 para US\$\s29,99\.$/,
    );
  });

  it("explains a quantity cut to the stock, in the singular and the plural", () => {
    expect(
      describeChange({ type: "quantity", productId: 83, title, from: 5, to: 3 }),
    ).toBe(
      "Restam só 3 unidades de Blue & Black Check Shirt: a quantidade passou de 5 para 3.",
    );
    expect(
      describeChange({ type: "quantity", productId: 83, title, from: 2, to: 1 }),
    ).toBe(
      "Resta só 1 unidade de Blue & Black Check Shirt: a quantidade passou de 2 para 1.",
    );
  });

  it("says when a product sold out or left the catalog", () => {
    expect(describeChange({ type: "sold-out", productId: 83, title })).toBe(
      "Blue & Black Check Shirt esgotou e saiu do subtotal.",
    );
    expect(describeChange({ type: "unavailable", productId: 83, title })).toBe(
      "Blue & Black Check Shirt não está mais disponível e saiu do subtotal.",
    );
  });
});
