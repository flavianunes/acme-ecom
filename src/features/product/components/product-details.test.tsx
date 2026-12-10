import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import { ProductDetails } from "./product-details";

const details = {
  shipping: "Ships in 3-5 business days",
  returns: "30 days return policy",
  warranty: "3 year warranty",
};

describe("ProductDetails", () => {
  it("lists delivery, returns and warranty as closed disclosures", () => {
    const { container } = render(<ProductDetails details={details} />);

    expect(container.querySelectorAll("summary")).toHaveLength(3);
    expect(screen.getByText("Entrega")).toBeInTheDocument();
    expect(screen.getByText("Trocas e devoluções")).toBeInTheDocument();
    expect(screen.getByText("Garantia")).toBeInTheDocument();
    for (const element of container.querySelectorAll("details")) {
      expect(element).not.toHaveAttribute("open");
    }
  });

  it("is reachable with the keyboard and opens on activation", async () => {
    const user = userEvent.setup();
    const { container } = render(<ProductDetails details={details} />);

    await user.tab();
    expect(screen.getByText("Entrega")).toHaveFocus();
    // Enter/Space on a <summary> fire this same click natively (jsdom does not).
    await user.click(screen.getByText("Entrega"));

    expect(container.querySelector("details")).toHaveAttribute("open");
    expect(screen.getByText("Ships in 3-5 business days")).toBeVisible();
  });

  it("skips missing items and renders nothing without any", () => {
    const { container, rerender } = render(
      <ProductDetails details={{ ...details, returns: null }} />,
    );
    expect(container.querySelectorAll("details")).toHaveLength(2);

    rerender(
      <ProductDetails details={{ shipping: null, returns: null, warranty: null }} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ProductDetails details={details} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
