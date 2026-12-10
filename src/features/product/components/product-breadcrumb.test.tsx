import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";
import { makeProductDetail } from "@/test/fixtures/products";

import { getProductBreadcrumb } from "../lib/product-breadcrumb";
import { ProductBreadcrumb } from "./product-breadcrumb";

const items = getProductBreadcrumb(makeProductDetail(), "Mens Shirts");

describe("ProductBreadcrumb", () => {
  it("links home and the category, and marks the product as the current page", () => {
    render(<ProductBreadcrumb items={items} />);

    expect(
      screen.getByRole("navigation", { name: "Trilha de navegação" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Mens Shirts" })).toHaveAttribute(
      "href",
      "/?categoria=mens-shirts",
    );
    expect(screen.getByText("Blue & Black Check Shirt")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ProductBreadcrumb items={items} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
