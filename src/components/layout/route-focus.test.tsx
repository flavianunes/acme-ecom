import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { setFocusIntent } from "./focus-intent";
import { RouteFocus } from "./route-focus";
import { MAIN_CONTENT_ID } from "./skip-link";

const navigation = vi.hoisted(() => ({ pathname: "/", search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

function Page({ title }: { title?: string }) {
  return (
    <>
      <button type="button">Storefront control</button>
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {title ? <h1>{title}</h1> : <p>No heading</p>}
      </main>
      <RouteFocus />
    </>
  );
}

describe("RouteFocus", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    navigation.search = "";
  });

  it("leaves focus untouched on the first render", () => {
    render(<Page title="Produtos" />);

    expect(document.body).toHaveFocus();
  });

  it("moves focus to the h1 after a route navigation", () => {
    const { rerender } = render(<Page title="Produtos" />);
    screen.getByRole("button", { name: "Storefront control" }).focus();

    navigation.pathname = "/produto/blue-black-check-shirt-83-men-fas-blu-083";
    rerender(<Page title="Blue & Black Check Shirt" />);

    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Blue & Black Check Shirt",
    });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("moves focus to the h1 when only the query changes (filter, sort, page)", () => {
    const { rerender } = render(<Page title="Produtos" />);
    screen.getByRole("button", { name: "Storefront control" }).focus();

    navigation.search = "categoria=tops";
    rerender(<Page title="tops" />);

    expect(screen.getByRole("heading", { level: 1, name: "tops" })).toHaveFocus();
  });

  it("falls back to main when the page has no h1", () => {
    const { rerender } = render(<Page title="Produtos" />);

    navigation.pathname = "/sacola";
    rerender(<Page />);

    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("focuses the element a control asked for instead of the h1", () => {
    const { rerender } = render(<Page title="Produtos" />);

    setFocusIntent("button");
    navigation.search = "pagina=2";
    rerender(<Page title="Produtos" />);

    expect(screen.getByRole("button", { name: "Storefront control" })).toHaveFocus();
  });

  it("keeps focus where it is when a control asks for it", () => {
    const { rerender } = render(<Page title="Produtos" />);
    const control = screen.getByRole("button", { name: "Storefront control" });
    control.focus();

    setFocusIntent(null);
    navigation.search = "ordem=menor-preco";
    rerender(<Page title="Produtos" />);

    expect(control).toHaveFocus();
  });
});
