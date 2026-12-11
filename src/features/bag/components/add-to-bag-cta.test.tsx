import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import type { BagProduct } from "../model/bag";
import { selectBagCount, selectQuantityOf, useBagStore } from "../store/bag-store";
import { AddToBagCta } from "./add-to-bag-cta";

const toast = vi.hoisted(() => ({ success: vi.fn(), info: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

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
  });

  it("adds one unit per click, updates the bag count and confirms", async () => {
    const user = userEvent.setup();
    render(<AddToBagCta product={shirt} />);
    const button = screen.getByRole("button", { name: "Adicionar à sacola" });

    await user.click(button);
    await user.click(button);

    expect(selectQuantityOf(83)(useBagStore.getState())).toBe(2);
    expect(selectBagCount(useBagStore.getState())).toBe(2);
    expect(toast.success).toHaveBeenCalledWith("Adicionado à sacola", {
      description: "Blue & Black Check Shirt",
    });
  });

  it("explains the stock limit instead of adding more", async () => {
    const user = userEvent.setup();
    render(<AddToBagCta product={{ ...shirt, stock: 1 }} />);
    const button = screen.getByRole("button", { name: "Adicionar à sacola" });

    await user.click(button);
    await user.click(button);

    expect(selectQuantityOf(83)(useBagStore.getState())).toBe(1);
    expect(toast.info).toHaveBeenCalledWith(
      "Você já tem todas as unidades disponíveis na sacola",
      { description: "Blue & Black Check Shirt" },
    );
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
