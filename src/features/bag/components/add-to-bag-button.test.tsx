import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import type { BagProduct } from "../model/bag";
import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { selectQuantityOf, useBagStore } from "../store/bag-store";
import { AddToBagButton } from "./add-to-bag-button";

const dress: BagProduct = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: 60.73,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 2,
};

const quantity = () => selectQuantityOf(dress.productId)(useBagStore.getState());

describe("AddToBagButton", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
    useBagFeedbackStore.setState({ feedback: null });
  });

  it("adds the product, publishes the feedback and increments on the next click", async () => {
    const user = userEvent.setup();
    render(<AddToBagButton product={dress} />);
    const button = screen.getByRole("button", { name: "Adicionar Dress Pea à sacola" });

    await user.click(button);
    expect(quantity()).toBe(1);
    expect(useBagFeedbackStore.getState().feedback).toMatchObject({
      product: { productId: dress.productId },
      result: "added",
    });

    await user.click(button);
    expect(quantity()).toBe(2);
  });

  it("explains when every unit in stock is already in the bag", async () => {
    const user = userEvent.setup();
    render(<AddToBagButton product={{ ...dress, stock: 1 }} />);
    const button = screen.getByRole("button");

    await user.click(button);
    await user.click(button);

    expect(quantity()).toBe(1);
    expect(useBagFeedbackStore.getState().feedback).toMatchObject({
      product: { productId: dress.productId },
      result: "stock-limit",
    });
  });

  it("is disabled and named as sold out when there is no stock", () => {
    render(<AddToBagButton product={{ ...dress, stock: 0 }} />);

    expect(screen.getByRole("button", { name: "Dress Pea esgotado" })).toBeDisabled();
  });

  it("swaps the plus for a check for a moment after adding", async () => {
    vi.useFakeTimers();
    try {
      render(<AddToBagButton product={dress} />);
      const button = screen.getByRole("button");
      const [plus, check] = button.querySelectorAll("svg");

      act(() => button.click());
      expect(check).toHaveClass("opacity-100");
      expect(plus).toHaveClass("opacity-0");

      act(() => vi.advanceTimersByTime(1500));
      expect(check).toHaveClass("opacity-0");
    } finally {
      vi.useRealTimers();
    }
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<AddToBagButton product={dress} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
