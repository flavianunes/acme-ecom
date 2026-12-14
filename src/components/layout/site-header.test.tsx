import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as React from "react";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { FALLBACK_CATEGORIES } from "./navigation-categories";
import { SiteHeaderView } from "./site-header";

const navigation = vi.hoisted(() => ({
  pathname: "/",
  search: "",
  /** While set, reading the URL suspends, like the streamed render on a real page. */
  pending: null as Promise<void> | null,
}));

vi.mock("next/navigation", async () => {
  const { use } = await vi.importActual<typeof React>("react");
  return {
    usePathname: () => navigation.pathname,
    useSearchParams: () => {
      if (navigation.pending) use(navigation.pending);
      return new URLSearchParams(navigation.search);
    },
  };
});

// next/form needs the App Router; a plain GET form keeps the same markup.
vi.mock("next/form", () => ({
  default: (props: ComponentProps<"form">) => <form {...props} />,
}));

function renderHeader() {
  return render(<SiteHeaderView categories={FALLBACK_CATEGORIES} />);
}

describe("SiteHeader", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    navigation.search = "";
    navigation.pending = null;
  });

  it("exposes the banner, the wordmark home link and the bag link", () => {
    renderHeader();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Acme, página inicial" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: /^Sacola/ })).toHaveAttribute(
      "href",
      "/sacola",
    );
  });

  describe("categories", () => {
    it("lists Novidades and every category as real links", () => {
      renderHeader();
      const nav = screen.getByRole("navigation", { name: "Categorias" });
      const links = within(nav).getAllByRole("link");

      expect(links).toHaveLength(11);
      expect(links[0]).toHaveTextContent("Novidades");
      expect(links[0]).toHaveAttribute("href", "/");
      expect(within(nav).getByRole("link", { name: "Womens Bags" })).toHaveAttribute(
        "href",
        "/?categoria=womens-bags",
      );
    });

    it("marks Novidades as current on the storefront without a category", () => {
      renderHeader();

      expect(screen.getByRole("link", { name: "Novidades" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    it("marks the category from the URL as current", () => {
      navigation.search = "categoria=tops&ordem=menor-preco";
      renderHeader();

      expect(screen.getByRole("link", { name: "Tops" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(screen.getByRole("link", { name: "Novidades" })).not.toHaveAttribute(
        "aria-current",
      );
    });

    it("marks nothing during a search or outside the storefront", () => {
      navigation.search = "q=watch";
      const { unmount } = renderHeader();
      expect(document.querySelector("[aria-current]")).toBeNull();
      unmount();

      navigation.pathname = "/sacola";
      navigation.search = "";
      renderHeader();
      expect(document.querySelector("[aria-current]")).toBeNull();
    });
  });

  describe("search", () => {
    it("is a GET form to the storefront, hidden until the toggle opens it", async () => {
      const user = userEvent.setup();
      navigation.search = "q=vestido";
      renderHeader();

      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;
      const details = toggle.closest("details")!;
      expect(details).not.toHaveAttribute("open");

      await user.click(toggle);

      expect(details).toHaveAttribute("open");
      const field = screen.getByRole("searchbox", { name: "Buscar produtos" });
      expect(field).toHaveAttribute("name", "q");
      expect(field).toHaveValue("vestido");
      expect(screen.getByRole("search", { name: "Buscar produtos" })).toHaveAttribute(
        "action",
        "/",
      );
    });

    it("closes on Escape and returns focus to the toggle", async () => {
      const user = userEvent.setup();
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      screen.getByRole("searchbox", { name: "Buscar produtos" }).focus();
      await user.keyboard("{Escape}");

      expect(toggle.closest("details")).not.toHaveAttribute("open");
      expect(toggle).toHaveFocus();
    });

    it("closes on Escape with focus outside the panel, without moving focus", async () => {
      const user = userEvent.setup();
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      // Focus leaves without a new target, e.g. the window lost focus.
      (document.activeElement as HTMLElement).blur();
      expect(toggle.closest("details")).toHaveAttribute("open");
      await user.keyboard("{Escape}");

      expect(toggle.closest("details")).not.toHaveAttribute("open");
      expect(document.body).toHaveFocus();
    });

    it("closes when Tab moves focus out of the panel, leaving focus there", async () => {
      const user = userEvent.setup();
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      screen.getByRole("button", { name: "Buscar" }).focus();
      await user.tab();

      expect(toggle.closest("details")).not.toHaveAttribute("open");
      expect(toggle.closest("details")).not.toContainElement(
        document.activeElement as HTMLElement,
      );
    });

    it("closes when the same search is sent again, returning focus to the toggle", async () => {
      const user = userEvent.setup();
      navigation.search = "q=vestido";
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;
      const form = screen.getByRole("search", { name: "Buscar produtos" });
      // jsdom cannot navigate; the real <Form> does a client-side navigation.
      form.addEventListener("submit", (event) => event.preventDefault());

      await user.click(toggle);
      await user.click(screen.getByRole("button", { name: "Buscar" }));

      expect(toggle.closest("details")).not.toHaveAttribute("open");
      expect(toggle).toHaveFocus();
    });

    it("stays open with the typed text when the URL is read after the panel opened", async () => {
      const user = userEvent.setup();
      let urlReady!: () => void;
      navigation.pending = new Promise((resolve) => {
        urlReady = resolve;
      });
      navigation.search = "q=vestido";
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      await user.type(
        screen.getByRole("searchbox", { name: "Buscar produtos" }),
        "watch",
      );
      navigation.pending = null;
      await act(async () => urlReady());

      expect(toggle.closest("details")).toHaveAttribute("open");
      const field = screen.getByRole("searchbox", { name: "Buscar produtos" });
      expect(field).toHaveValue("watch");
      expect(field).toHaveFocus();
    });

    it("closes after a navigation and shows the new search in the field", async () => {
      const user = userEvent.setup();
      navigation.search = "q=vestido";
      const { rerender } = renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      navigation.search = "q=watch";
      rerender(<SiteHeaderView categories={FALLBACK_CATEGORIES} />);

      expect(toggle.closest("details")).not.toHaveAttribute("open");
      expect(screen.getByRole("searchbox", { name: "Buscar produtos" })).toHaveValue(
        "watch",
      );
    });

    it("closes when clicking outside", async () => {
      const user = userEvent.setup();
      renderHeader();
      const toggle = screen.getByText("Buscar", { selector: "span" }).closest("summary")!;

      await user.click(toggle);
      await user.click(screen.getByRole("link", { name: "Acme, página inicial" }));

      expect(toggle.closest("details")).not.toHaveAttribute("open");
    });
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderHeader();

    expect(await axe(container)).toHaveNoViolations();
  });
});
