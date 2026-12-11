import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";
import { makeProduct } from "@/test/fixtures/products";

import { BagEmpty } from "./bag-empty";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), info: vi.fn() } }));

const newArrivals = [
  makeProduct({ id: 83 }),
  makeProduct({ id: 85, title: "Man Plaid Shirt" }),
];

describe("BagEmpty", () => {
  it("says the bag is empty and links to the products", () => {
    render(<BagEmpty newArrivals={newArrivals} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Sua sacola está vazia" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver produtos" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("suggests the newest products, with quick add", () => {
    render(<BagEmpty newArrivals={newArrivals} />);
    const section = screen.getByRole("region", { name: "Novidades" });

    expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(
      within(section).getByRole("heading", { level: 3, name: "Man Plaid Shirt" }),
    ).toBeInTheDocument();
    expect(
      within(section).getAllByRole("button", { name: /Adicionar .* à sacola/ }),
    ).toHaveLength(2);
  });

  it("hides the suggestions when there are none", () => {
    render(<BagEmpty newArrivals={[]} />);

    expect(screen.queryByRole("region", { name: "Novidades" })).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<BagEmpty newArrivals={newArrivals} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
