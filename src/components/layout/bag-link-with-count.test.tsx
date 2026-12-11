import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useBagStore } from "@/features/bag/store/bag-store";

import { BagLinkWithCount } from "./bag-link-with-count";

const item = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: null,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 5,
};

describe("BagLinkWithCount", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
  });

  it("shows the live count once hydrated", () => {
    render(<BagLinkWithCount />);
    expect(screen.getByRole("link", { name: "Sacola, vazia" })).toBeInTheDocument();

    act(() => {
      useBagStore.getState().add(item);
      useBagStore.getState().add(item);
    });

    expect(screen.getByRole("link", { name: "Sacola, 2 itens" })).toBeInTheDocument();
    expect(screen.getByText("2")).toHaveAttribute("aria-hidden", "true");
  });
});
