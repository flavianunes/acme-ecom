import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";
import { makeProduct, makeProductDetail } from "@/test/fixtures/products";

import { getProductBreadcrumb } from "../lib/product-breadcrumb";
import { ProductView } from "./product-view";

const product = makeProductDetail();
const breadcrumb = getProductBreadcrumb(product, "Mens Shirts");
const related = [
  makeProduct({ id: 85, title: "Man Plaid Shirt" }),
  makeProduct({ id: 87, title: "Men Check Shirt" }),
];

function renderView(overrides: Parameters<typeof makeProductDetail>[0] = {}) {
  const view = makeProductDetail(overrides);
  return render(
    <ProductView
      product={view}
      breadcrumb={getProductBreadcrumb(view, "Mens Shirts")}
      related={related}
    />,
  );
}

describe("ProductView", () => {
  it("renders what the PDP must have: name, price, gallery, add to bag, details, reviews and related", () => {
    render(<ProductView product={product} breadcrumb={breadcrumb} related={related} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Blue & Black Check Shirt" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fashion Trends")).toBeInTheDocument();
    // The related cards repeat the price; the first one is the product's.
    expect(screen.getAllByText(/US\$\s29,99/)[0]).toBeInTheDocument();
    expect(screen.getAllByText("Preço original:")[0]).toHaveClass("sr-only");
    expect(
      screen.getByRole("link", { name: /Avaliação 3,6 de 5.*2 avaliações/ }),
    ).toHaveAttribute("href", "#avaliacoes");
    expect(screen.getAllByRole("button", { name: /^Foto \d de 4$/ })).toHaveLength(4);
    expect(screen.getByRole("button", { name: "Adicionar à sacola" })).toBeEnabled();
    expect(screen.getByText("Em estoque")).toBeInTheDocument();
    expect(screen.getByText(/classic check pattern/)).toBeInTheDocument();
    expect(screen.getByText("Garantia")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Avaliações" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Você também pode gostar" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Man Plaid Shirt" }),
    ).toBeInTheDocument();
  });

  it("reads in buying order: name, price, rating, add to bag, description", () => {
    const { container } = render(
      <ProductView product={product} breadcrumb={breadcrumb} related={[]} />,
    );
    const text = container.textContent ?? "";
    const order = [
      "Blue & Black Check Shirt",
      "US$",
      "Avaliação",
      "Adicionar à sacola",
      "classic",
    ];

    const start = text.indexOf("Fashion Trends");
    const positions = order.map((part) => text.indexOf(part, start));
    expect(start).toBeGreaterThanOrEqual(0);
    for (const position of positions) expect(position).toBeGreaterThanOrEqual(0);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("handles a sold-out product without brand or reviews", () => {
    renderView({ availability: "out-of-stock", stock: 0, brand: null, reviews: [] });

    expect(screen.getByRole("button", { name: "Esgotado" })).toBeDisabled();
    expect(screen.queryByText("Em estoque")).not.toBeInTheDocument();
    expect(screen.queryByText("Fashion Trends")).not.toBeInTheDocument();
    expect(
      screen.getByText("Este produto ainda não tem avaliações."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /avaliações/ })).not.toBeInTheDocument();
  });

  it("warns when stock is low and says when there is no rating", () => {
    renderView({ availability: "low-stock", stock: 3, rating: 0, reviews: [] });

    expect(screen.getByText("Últimas unidades")).toBeInTheDocument();
    expect(screen.getByText("Sem avaliações")).toBeInTheDocument();
  });

  it("hides the related section when there is nothing related", () => {
    render(<ProductView product={product} breadcrumb={breadcrumb} related={[]} />);

    expect(screen.queryByText("Você também pode gostar")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <ProductView product={product} breadcrumb={breadcrumb} related={related} />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
