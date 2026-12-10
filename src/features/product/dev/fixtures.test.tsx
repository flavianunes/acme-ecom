import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { ProductView } from "../components/product-view";
import { getProductBreadcrumb } from "../lib/product-breadcrumb";
import { buildProductJsonLd, serializeJsonLd } from "../lib/structured-data";
import { DEV_PRODUCT_DATASETS, isDevProductDataset } from "./fixtures";
import type { DevProductData } from "./fixtures";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), info: vi.fn() } }));

function renderWith({ product, related, categoryName }: DevProductData) {
  return render(
    <ProductView
      product={product}
      breadcrumb={getProductBreadcrumb(product, categoryName)}
      related={related}
    />,
  );
}

// Regression check: the PDP against the worst realistic data.
describe("PDP with the worst-case dataset", () => {
  const worst = DEV_PRODUCT_DATASETS.worst();

  it("renders markup in the name as text, and the JSON-LD cannot close its tag", () => {
    const { container } = renderWith(worst);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "</script><b>Limited</b>",
    );
    expect(container.querySelector("h1 b")).toBeNull();
    const json = serializeJsonLd(
      buildProductJsonLd(worst.product, { categoryName: "x" }),
    );
    expect(json).not.toContain("</script");
  });

  it("steps the long name down from display size", () => {
    renderWith(worst);

    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-2xl");
  });

  it("shows five reviews, then reveals the rest and moves focus to the first new one", async () => {
    const user = userEvent.setup();
    renderWith(worst);
    const section = document.getElementById("avaliacoes")!;

    expect(within(section).getAllByRole("listitem")).toHaveLength(5);
    await user.click(
      within(section).getByRole("button", { name: "Mostrar todas as 50 avaliações" }),
    );

    const items = within(section).getAllByRole("listitem");
    expect(items).toHaveLength(50);
    expect(items[5]).toHaveFocus();
    expect(within(section).queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps more than four thumbnails in one scrolling row", () => {
    renderWith(worst);

    const thumbs = screen.getAllByRole("button", { name: /^Foto \d de 6$/ });
    expect(thumbs).toHaveLength(6);
    expect(thumbs[0]).toHaveClass("shrink-0");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWith(worst);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("PDP with nothing optional", () => {
  it("is sold out, with no brand, description, details, reviews or related", () => {
    renderWith(DEV_PRODUCT_DATASETS.empty());

    expect(screen.getByRole("button", { name: "Esgotado" })).toBeDisabled();
    expect(screen.getByText("Sem avaliações")).toBeInTheDocument();
    expect(
      screen.getByText("Este produto ainda não tem avaliações."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Entrega")).not.toBeInTheDocument();
    expect(screen.queryByText("Você também pode gostar")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Foto/ })).not.toBeInTheDocument();
  });
});

describe("PDP with one of everything", () => {
  it("uses the singular and hides the gallery controls", () => {
    renderWith(DEV_PRODUCT_DATASETS.one());

    expect(screen.getAllByText("1 avaliação").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /^Foto/ })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Mostrar todas/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Últimas unidades")).toBeInTheDocument();
  });
});

describe("isDevProductDataset", () => {
  it("accepts only the known datasets", () => {
    expect(isDevProductDataset("worst")).toBe(true);
    expect(isDevProductDataset("toString")).toBe(false);
    expect(isDevProductDataset(undefined)).toBe(false);
  });
});
