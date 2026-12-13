import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { consumeFocusIntent, setFocusIntent } from "./focus-intent";
import { RouteFocus } from "./route-focus";
import { MAIN_CONTENT_ID } from "./skip-link";

const navigation = vi.hoisted(() => ({ pathname: "/", search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

function Page({ title, hiddenTitle }: { title?: string; hiddenTitle?: string }) {
  return (
    <>
      <button type="button">Storefront control</button>
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {/* A previous route kept in the DOM by <Activity mode="hidden">. */}
        {hiddenTitle ? (
          <div style={{ display: "none" }}>
            <h1>{hiddenTitle}</h1>
          </div>
        ) : null}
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

  afterEach(() => {
    consumeFocusIntent();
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

  it("skips an h1 hidden by a previous route and focuses the visible one", () => {
    const { rerender } = render(<Page title="Produtos" />);

    navigation.pathname = "/sacola";
    rerender(<Page hiddenTitle="Produtos" title="Sacola" />);

    expect(screen.getByRole("heading", { level: 1, name: "Sacola" })).toHaveFocus();
  });

  it("waits for an h1 that streams in after the navigation", async () => {
    const { rerender } = render(<Page title="Produtos" />);
    screen.getByRole("button", { name: "Storefront control" }).focus();

    navigation.pathname = "/produto/blue-black-check-shirt-83-men-fas-blu-083";
    rerender(<Page hiddenTitle="Produtos" />);
    expect(screen.getByRole("main")).toHaveFocus();

    rerender(<Page hiddenTitle="Produtos" title="Blue & Black Check Shirt" />);

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { level: 1, name: "Blue & Black Check Shirt" }),
      ).toHaveFocus(),
    );
  });

  it("does not take focus back when the person moved it while the h1 streamed in", async () => {
    const { rerender } = render(<Page title="Produtos" />);

    navigation.pathname = "/sacola";
    rerender(<Page />);
    const control = screen.getByRole("button", { name: "Storefront control" });
    control.focus();

    rerender(<Page title="Sacola" />);

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument(),
    );
    expect(control).toHaveFocus();
  });

  it("waits for the element a control asked for when it is not rendered yet", async () => {
    function Grid({ items }: { items: number }) {
      return (
        <>
          <main id={MAIN_CONTENT_ID} tabIndex={-1}>
            <h1>Produtos</h1>
            {Array.from({ length: items }, (_, index) => (
              <a key={index} href={`#${index}`} data-index={index}>
                Produto {index}
              </a>
            ))}
          </main>
          <RouteFocus />
        </>
      );
    }
    const { rerender } = render(<Grid items={1} />);

    setFocusIntent('[data-index="1"]');
    navigation.search = "pagina=2";
    rerender(<Grid items={1} />);
    rerender(<Grid items={2} />);

    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Produto 1" })).toHaveFocus(),
    );
  });
});
