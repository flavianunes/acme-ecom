import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BagLinkWithCount } from "@/components/layout/bag-link-with-count";

import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { useBagStore } from "../store/bag-store";
import { DevBagItems } from "./dev-bag-items";
import { replayAdds } from "./popover-bench";
import {
  DEV_POPOVER_CASES,
  type DevPopoverCaseName,
  isDevPopoverCase,
} from "./popover-fixtures";

/** The bench's wiring: swap the bag in, then replay the adds. */
function renderCase(name: DevPopoverCaseName) {
  const fixture = DEV_POPOVER_CASES[name]();
  const view = render(
    <>
      <DevBagItems items={fixture.items} />
      <nav aria-label="Atalhos da loja">
        <BagLinkWithCount />
      </nav>
    </>,
  );
  act(() => {
    replayAdds(fixture);
    vi.runAllTimers();
  });
  return view;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  useBagStore.setState({ items: [], persistenceAvailable: true, changes: [] });
  useBagFeedbackStore.setState({ feedback: null });
});

afterEach(() => {
  vi.useRealTimers();
});

// Regression check: the popover and the header badge against the worst
// realistic data.
describe("added-to-bag popover with the worst-case data", () => {
  it("caps the badge at 99+ and groups thousands in the count", () => {
    renderCase("long");

    expect(screen.getByRole("link", { name: "Sacola, 1.285 itens" })).toHaveTextContent(
      "99+",
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Sacola · 1.285 itens")).toBeInTheDocument();
    expect(within(dialog).getByText(/US\$\s13\.996\.092,15/)).toBeInTheDocument();
  });

  it("renders markup in a name as text", () => {
    renderCase("long");

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/<\/script><b>Limited<\/b>$/)).toBeInTheDocument();
    expect(dialog.querySelector("b")).toBeNull();
  });

  it("shows six-digit prices whole", () => {
    renderCase("price");

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("US$ 369.999,99")).toBeInTheDocument();
    expect(within(dialog).getByText("US$ 435.294,11")).toBeInTheDocument();
  });

  it("ends a burst of adds on the last product, still open", () => {
    renderCase("burst");

    const dialog = screen.getByRole("dialog", { name: "Adicionado à sacola" });
    expect(within(dialog).getByText(/^Áo dài lụa thêu tay/)).toBeInTheDocument();
    expect(within(dialog).getByText("Sacola · 7 itens")).toBeInTheDocument();
  });

  it("tells the customer every unit is already in the bag", () => {
    renderCase("stock-limit");

    expect(
      screen.getByRole("dialog", { name: "Você já tem todas as unidades disponíveis" }),
    ).toBeInTheDocument();
  });

  it("says 1 item for the first add", () => {
    renderCase("one");

    expect(screen.getByText("Sacola · 1 item")).toBeInTheDocument();
  });

  it("only knows its own case names", () => {
    expect(isDevPopoverCase("burst")).toBe(true);
    expect(isDevPopoverCase("toString")).toBe(false);
    expect(isDevPopoverCase(undefined)).toBe(false);
  });
});
