import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";
import { makeBagItem, makeDressItem } from "@/test/fixtures/bag";

import { BagSummary } from "./bag-summary";

function value(term: string) {
  return screen.getByText(term).nextElementSibling;
}

describe("BagSummary", () => {
  it("is a labelled section with the item count and the subtotal", () => {
    render(
      <BagSummary
        items={[makeBagItem({ quantity: 2 }), makeDressItem({ quantity: 1 })]}
      />,
    );

    expect(screen.getByRole("region", { name: "Resumo" })).toBeInTheDocument();
    expect(value("Itens no subtotal")).toHaveTextContent("3");
    // 2 × 29,99 + 49,99
    expect(value("Subtotal")).toHaveTextContent(/^US\$\s109,97$/);
  });

  it("shows the savings only when there are any", () => {
    const { rerender } = render(<BagSummary items={[makeBagItem({ quantity: 2 })]} />);

    // 2 × (35,43 − 29,99)
    expect(value("Você economiza")).toHaveTextContent(/^US\$\s10,88$/);

    rerender(<BagSummary items={[makeDressItem()]} />);

    expect(screen.queryByText("Você economiza")).not.toBeInTheDocument();
  });

  it("leaves sold-out and unavailable lines out of the sums", () => {
    render(
      <BagSummary
        items={[
          makeDressItem({ quantity: 2 }),
          makeBagItem({ quantity: 3, status: "sold-out", stock: 0 }),
          makeBagItem({ productId: 99, quantity: 1, status: "unavailable" }),
        ]}
      />,
    );

    expect(value("Itens no subtotal")).toHaveTextContent("2");
    expect(value("Subtotal")).toHaveTextContent(/^US\$\s99,98$/);
    expect(screen.queryByText("Você economiza")).not.toBeInTheDocument();
  });

  it("sums in cents, without floating point drift", () => {
    render(
      <BagSummary
        items={[
          makeDressItem({ price: 0.1, originalPrice: null }),
          makeBagItem({ price: 0.2, originalPrice: null }),
        ]}
      />,
    );

    expect(value("Subtotal")).toHaveTextContent(/^US\$\s0,30$/);
  });

  it("explains shipping and payment, links back to the store and has no checkout", () => {
    render(<BagSummary items={[makeBagItem()]} />);

    expect(
      screen.getByText("Frete e pagamento são calculados no checkout."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continuar comprando" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<BagSummary items={[makeBagItem({ quantity: 2 })]} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
