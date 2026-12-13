import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import type { BagProduct } from "../model/bag";
import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { selectBagCount, selectQuantityOf, useBagStore } from "../store/bag-store";
import { AddToBagCta } from "./add-to-bag-cta";

const shirt: BagProduct = {
  productId: 83,
  sku: "MEN-FAS-BLU-083",
  slug: "blue-black-check-shirt",
  title: "Blue & Black Check Shirt",
  price: 29.99,
  originalPrice: 35.43,
  image:
    "https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp",
  stock: 38,
};

describe("AddToBagCta", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
    useBagFeedbackStore.setState({ feedback: null });
  });

  it("adds one unit per click, updates the bag count and confirms", async () => {
    const user = userEvent.setup();
    render(<AddToBagCta product={shirt} />);
    const button = screen.getByRole("button", { name: "Adicionar à sacola" });

    await user.click(button);
    await user.click(button);

    expect(selectQuantityOf(83)(useBagStore.getState())).toBe(2);
    expect(selectBagCount(useBagStore.getState())).toBe(2);
    expect(useBagFeedbackStore.getState().feedback).toMatchObject({
      product: { productId: shirt.productId },
      result: "added",
    });
  });

  it("explains the stock limit instead of adding more", async () => {
    const user = userEvent.setup();
    render(<AddToBagCta product={{ ...shirt, stock: 1 }} />);
    const button = screen.getByRole("button", { name: "Adicionar à sacola" });

    await user.click(button);
    await user.click(button);

    expect(selectQuantityOf(83)(useBagStore.getState())).toBe(1);
    expect(useBagFeedbackStore.getState().feedback).toMatchObject({
      product: { productId: shirt.productId },
      result: "stock-limit",
    });
  });

  it("is disabled and says Esgotado when sold out", () => {
    render(<AddToBagCta product={{ ...shirt, stock: 0 }} />);

    expect(screen.getByRole("button", { name: "Esgotado" })).toBeDisabled();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<AddToBagCta product={shirt} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
