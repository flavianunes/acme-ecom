import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FALLBACK_CATEGORIES } from "@/components/layout/navigation-categories";
import { axe } from "@/test/axe";
import { makeProduct } from "@/test/fixtures/products";

import { queryCatalog } from "../lib/query-catalog";
import { DEFAULT_CATALOG_QUERY } from "../lib/search-params";
import type { CatalogQuery } from "../model/product";
import { StorefrontView } from "./storefront";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const catalog = Array.from({ length: 49 }, (_, index) =>
  makeProduct({
    id: index + 1,
    title: `Product ${index + 1}`,
    category: index < 5 ? "tops" : "mens-shirts",
    createdAt: new Date(Date.UTC(2026, 0, 49 - index)).toISOString(),
  }),
);

function renderStorefront(patch: Partial<CatalogQuery> = {}, search = "") {
  const query = { ...DEFAULT_CATALOG_QUERY, ...patch };
  return render(
    <StorefrontView
      query={query}
      page={queryCatalog(catalog, query)}
      categories={FALLBACK_CATEGORIES}
      search={search}
    />,
  );
}

describe("StorefrontView", () => {
  it("opens on Novidades with the first 21 products and a lead tile", () => {
    renderStorefront();

    expect(
      screen.getByRole("heading", { level: 1, name: "Novidades" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Coleção Acme")).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(21);
    expect(items[0]).toHaveClass("col-span-2");
    expect(items[1]).not.toHaveClass("col-span-2");
    expect(within(items[0]!).getByRole("heading")).toHaveTextContent("Product 1");
  });

  it("announces the progress and links to the next cumulative page", () => {
    renderStorefront({}, "utm_source=news");

    expect(screen.getByText("Mostrando 21 de 49 produtos")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    expect(screen.getByRole("link", { name: "Ver mais produtos" })).toHaveAttribute(
      "href",
      "/?utm_source=news&pagina=2",
    );
  });

  it("hides Ver mais on the last page", () => {
    renderStorefront({ page: 3 });

    expect(screen.getAllByRole("listitem")).toHaveLength(49);
    expect(
      screen.queryByRole("link", { name: "Ver mais produtos" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("49 produtos")).toBeInTheDocument();
  });

  it("marks only the products added by the current page as new", () => {
    renderStorefront({ page: 2 });

    const items = screen.getAllByRole("listitem");
    expect(items[20]).not.toHaveAttribute("data-new");
    expect(items[21]).toHaveAttribute("data-new");
  });

  it("titles a category and counts its products", () => {
    renderStorefront({ category: "tops" });

    expect(screen.getByRole("heading", { level: 1, name: "Tops" })).toBeInTheDocument();
    expect(screen.getByText("Categoria")).toBeInTheDocument();
    expect(screen.getAllByText("5 produtos")).toHaveLength(2);
  });

  it("shows the empty state with a way out, and no sort control", () => {
    renderStorefront({ q: "nothing", sort: "relevancia" }, "q=nothing");

    expect(
      screen.getByRole("heading", { level: 1, name: "“nothing”" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Nenhum produto encontrado" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Limpar busca" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.queryByLabelText("Ordenar por")).not.toBeInTheDocument();
  });

  it("shows the no-results message once, keeping the announcement", () => {
    renderStorefront({ q: "nothing", sort: "relevancia" }, "q=nothing");

    const messages = screen.getAllByText("Nenhum produto encontrado");
    expect(messages).toHaveLength(2);
    expect(
      messages.filter((message) => !message.classList.contains("sr-only")),
    ).toHaveLength(1);
    expect(messages.find((message) => message.hasAttribute("aria-live"))).toHaveClass(
      "sr-only",
    );
  });

  it("clears only the search, keeping the category", () => {
    renderStorefront(
      { q: "nothing", category: "tops", sort: "relevancia" },
      "categoria=tops&q=nothing",
    );

    expect(screen.getByRole("link", { name: "Limpar busca" })).toHaveAttribute(
      "href",
      "/?categoria=tops",
    );
  });

  it("offers every category when a category is empty", () => {
    const query = { ...DEFAULT_CATALOG_QUERY, category: "tops" as const };
    render(
      <StorefrontView
        query={query}
        page={queryCatalog([], query)}
        categories={FALLBACK_CATEGORIES}
        search="categoria=tops"
      />,
    );

    expect(
      screen.getByText("Não há produtos nesta categoria agora."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todas as categorias" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("has no way out to offer when the whole store is empty", () => {
    render(
      <StorefrontView
        query={DEFAULT_CATALOG_QUERY}
        page={queryCatalog([], DEFAULT_CATALOG_QUERY)}
        categories={FALLBACK_CATEGORIES}
        search=""
      />,
    );

    expect(
      screen.getByText("Não há produtos na loja agora. Volte mais tarde."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Limpar busca|Ver todas as categorias/ }),
    ).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderStorefront();

    expect(await axe(container)).toHaveNoViolations();
  });
});
