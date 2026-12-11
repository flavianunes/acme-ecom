import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";
import { makeBagItem } from "@/test/fixtures/bag";

import type { BagItem } from "../model/bag";
import { BagLineItem } from "./bag-line-item";

const PDP = "/produto/blue-black-check-shirt-83-men-fas-blu-083";

function renderLine(item: BagItem = makeBagItem({ quantity: 2 })) {
  const onQuantityChange = vi.fn();
  const onRemove = vi.fn();
  const view = render(
    <ul>
      <BagLineItem item={item} onQuantityChange={onQuantityChange} onRemove={onRemove} />
    </ul>,
  );
  return { ...view, onQuantityChange, onRemove };
}

describe("BagLineItem", () => {
  it("shows the name as a heading linked to the product page, the prices and the line total", () => {
    renderLine();
    const line = screen.getByRole("listitem");

    expect(
      within(line).getByRole("heading", { level: 2, name: "Blue & Black Check Shirt" }),
    ).toBeInTheDocument();
    expect(
      within(line).getByRole("link", { name: "Blue & Black Check Shirt" }),
    ).toHaveAttribute("href", PDP);
    expect(within(line).getByText(/^US\$\s29,99$/)).toBeInTheDocument();
    expect(within(line).getByText(/^US\$\s35,43$/).tagName).toBe("S");
    expect(line).toHaveTextContent(/Total do item: US\$\s59,98/);
  });

  it("links the photo to the product page without adding a second tab stop", () => {
    const { container } = renderLine();
    const photoLink = container.querySelector(`a[href="${PDP}"][tabindex="-1"]`);

    expect(photoLink).toHaveAttribute("aria-hidden", "true");
    expect(photoLink?.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("changes the quantity and asks to remove", async () => {
    const user = userEvent.setup();
    const { onQuantityChange, onRemove } = renderLine();

    await user.click(
      screen.getByRole("button", {
        name: "Aumentar quantidade de Blue & Black Check Shirt",
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "Remover Blue & Black Check Shirt" }),
    );

    expect(onQuantityChange).toHaveBeenCalledWith(3);
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("marks a sold-out line, disables its quantity and leaves it out of the subtotal", () => {
    renderLine(makeBagItem({ quantity: 2, stock: 0, status: "sold-out" }));

    expect(screen.getByText("Esgotado · fora do subtotal")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Aumentar quantidade de Blue & Black Check Shirt",
      }),
    ).toBeDisabled();
    expect(screen.queryByText(/Total do item/)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remover Blue & Black Check Shirt" }),
    ).toBeEnabled();
  });

  it("marks a line that left the catalog", () => {
    renderLine(makeBagItem({ status: "unavailable" }));

    expect(screen.getByText("Indisponível · fora do subtotal")).toBeInTheDocument();
  });

  it("shows only the price when there is no discount", () => {
    renderLine(makeBagItem({ originalPrice: null }));

    expect(screen.queryByText("Preço original:")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderLine();

    expect(await axe(container)).toHaveNoViolations();
  });
});
