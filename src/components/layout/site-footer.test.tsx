import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { FALLBACK_CATEGORIES } from "./navigation-categories";
import { SiteFooterView } from "./site-footer";
import { MAIN_CONTENT_ID } from "./skip-link";

function stubMatchMedia(reduceMotion: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: reduceMotion, media: query })),
  );
}

describe("SiteFooter", () => {
  beforeEach(() => {
    stubMatchMedia(false);
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it("exposes the contentinfo landmark with every category link", () => {
    render(<SiteFooterView categories={FALLBACK_CATEGORIES} />);

    const nav = within(screen.getByRole("contentinfo")).getByRole("navigation", {
      name: "Todas as categorias",
    });
    expect(within(nav).getAllByRole("link")).toHaveLength(11);
    expect(within(nav).getByRole("link", { name: "Sunglasses" })).toHaveAttribute(
      "href",
      "/?categoria=sunglasses",
    );
  });

  it("hides the decorative wordmark from assistive technology", () => {
    render(<SiteFooterView categories={FALLBACK_CATEGORIES} />);

    expect(screen.getByText("Acme", { selector: "p" })).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it.each([
    [false, "smooth"],
    [true, "auto"],
  ])(
    "back to top scrolls up (reduced motion: %s → %s) and focuses the main content",
    async (reduceMotion, behavior) => {
      stubMatchMedia(reduceMotion);
      const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
      const user = userEvent.setup();
      render(
        <>
          <main id={MAIN_CONTENT_ID} tabIndex={-1} />
          <SiteFooterView categories={FALLBACK_CATEGORIES} />
        </>,
      );

      await user.click(screen.getByRole("button", { name: "Voltar ao topo" }));

      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior });
      expect(screen.getByRole("main")).toHaveFocus();
    },
  );

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<SiteFooterView categories={FALLBACK_CATEGORIES} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
