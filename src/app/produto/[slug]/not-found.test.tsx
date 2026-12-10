import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import ProductNotFound from "./not-found";

describe("ProductNotFound", () => {
  it("says the product was not found and links back to the storefront", async () => {
    const { container } = render(<ProductNotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Produto não encontrado" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver a vitrine" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
