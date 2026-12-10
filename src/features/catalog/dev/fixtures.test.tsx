import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FALLBACK_CATEGORIES } from "@/components/layout/navigation-categories";
import { axe } from "@/test/axe";

import { StorefrontView } from "../components/storefront";
import { queryCatalog } from "../lib/query-catalog";
import { DEFAULT_CATALOG_QUERY } from "../lib/search-params";
import { DEV_DATASETS, isDevDataset } from "./fixtures";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function renderWith(products: ReturnType<(typeof DEV_DATASETS)["worst"]>, q = "") {
  const query = {
    ...DEFAULT_CATALOG_QUERY,
    q,
    sort: q ? ("relevancia" as const) : DEFAULT_CATALOG_QUERY.sort,
  };
  return render(
    <StorefrontView
      query={query}
      page={queryCatalog(products, query)}
      categories={FALLBACK_CATEGORIES}
      search=""
    />,
  );
}

// Regression check: the storefront against the worst realistic data.
describe("storefront with the worst-case dataset", () => {
  it("renders markup in titles as text, never as HTML", () => {
    const { container } = renderWith(DEV_DATASETS.worst());

    expect(
      screen.getByText("Tee <b>Limited</b> & Co. &amp; Friends"),
    ).toBeInTheDocument();
    expect(container.querySelector("article b")).toBeNull();
  });

  it("formats large counts", () => {
    renderWith(DEV_DATASETS.huge());

    expect(screen.getByText("Mostrando 21 de 1.284 produtos")).toBeInTheDocument();
  });

  it("steps the heading down for a long search term", () => {
    renderWith(
      DEV_DATASETS.empty(),
      "https://www.example.com/products/womens-leather-crossbody-handbag",
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-2xl");
  });

  it("keeps a single product as the lead tile", () => {
    renderWith(DEV_DATASETS.one());

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("1 produto", { selector: "p" })).toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWith(DEV_DATASETS.worst());

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("isDevDataset", () => {
  it("accepts only known dataset names", () => {
    expect(isDevDataset("worst")).toBe(true);
    expect(isDevDataset("toString")).toBe(false);
    expect(isDevDataset(null)).toBe(false);
  });
});
