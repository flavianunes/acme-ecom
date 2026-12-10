import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { BAG_STORAGE_KEY, useBagStore } from "@/features/bag/store/bag-store";

import { BagLinkWithCount } from "./bag-link-with-count";

const item = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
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

  it("follows changes made in another tab", async () => {
    render(<BagLinkWithCount />);

    window.localStorage.setItem(
      BAG_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ ...item, quantity: 3 }] }, version: 1 }),
    );
    await act(async () => {
      window.dispatchEvent(new StorageEvent("storage", { key: BAG_STORAGE_KEY }));
      await Promise.resolve();
    });

    expect(
      await screen.findByRole("link", { name: "Sacola, 3 itens" }),
    ).toBeInTheDocument();
  });
});
