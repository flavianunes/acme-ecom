import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { consumeFocusIntent } from "@/components/layout/focus-intent";
import { axe } from "@/test/axe";

import { DEFAULT_CATALOG_QUERY } from "../lib/search-params";
import type { CatalogQuery } from "../model/product";
import { CatalogTransitionProvider } from "./catalog-transition";
import { SortSelect } from "./sort-select";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function renderSelect(patch: Partial<CatalogQuery> = {}, search = "") {
  return render(
    <CatalogTransitionProvider>
      <SortSelect query={{ ...DEFAULT_CATALOG_QUERY, ...patch }} search={search} />
    </CatalogTransitionProvider>,
  );
}

describe("SortSelect", () => {
  it("offers newest first and no relevance outside a search", () => {
    renderSelect();

    const select = screen.getByRole("combobox", { name: "Ordenar por" });
    expect(select).toHaveValue("mais-recentes");
    expect(screen.queryByRole("option", { name: "Relevância" })).not.toBeInTheDocument();
  });

  it("offers relevance first during a search", () => {
    renderSelect({ q: "shirt", sort: "relevancia" });

    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Relevância");
  });

  it("navigates keeping the other parameters, back to page 1, and keeps focus", async () => {
    const user = userEvent.setup();
    renderSelect({ category: "tops", page: 2 }, "categoria=tops&pagina=2&utm_source=x");

    await user.selectOptions(screen.getByRole("combobox"), "menor-preco");

    expect(router.push).toHaveBeenCalledWith(
      "/?categoria=tops&utm_source=x&ordem=menor-preco",
      { scroll: false },
    );
    expect(consumeFocusIntent()).toEqual({ selector: null });
  });

  it("is a GET form that works without JavaScript", () => {
    const { container } = renderSelect({ category: "tops", q: "dress" });

    const form = container.querySelector("form")!;
    expect(form).toHaveAttribute("method", "get");
    expect(form).toHaveAttribute("action", "/");
    expect(form.querySelector('input[name="categoria"]')).toHaveValue("tops");
    expect(form.querySelector('input[name="q"]')).toHaveValue("dress");
    expect(screen.getByRole("combobox")).toHaveAttribute("name", "ordem");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderSelect();

    expect(await axe(container)).toHaveNoViolations();
  });
});
