import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";
import { makeBagItem } from "@/test/fixtures/bag";

import { BagView } from "../components/bag-view";
import { BAG_STORAGE_KEY, useBagStore } from "../store/bag-store";
import { DevBagItems } from "./dev-bag-items";
import { DEV_BAG_DATASETS, type DevBagDataset, isDevBagDataset } from "./fixtures";

/** The page's dev wiring: swap the bag in, then reconcile it with the fixture catalog. */
function renderDataset(dataset: DevBagDataset) {
  const { items, catalog } = DEV_BAG_DATASETS[dataset]();
  return render(
    <>
      <DevBagItems items={items} />
      <BagView catalog={catalog} newArrivals={[]} />
    </>,
  );
}

function summary() {
  return screen.getByRole("region", { name: "Resumo" });
}

// DevBagItems gives the saved bag back a tick after unmounting (see there).
afterEach(async () => {
  cleanup();
  await new Promise((resolve) => setTimeout(resolve));
});

beforeEach(() => {
  useBagStore.setState({ items: [], persistenceAvailable: true, changes: [] });
});

// Regression check: the bag page against the worst realistic data.
describe("bag page with the worst-case dataset", () => {
  it("renders markup in a name as text", () => {
    const { container } = renderDataset("worst");

    expect(
      screen.getByRole("link", { name: /Tennis Bracelet .*<\/script><b>Limited<\/b>/ }),
    ).toBeInTheDocument();
    expect(container.querySelector("h2 b")).toBeNull();
  });

  it("groups thousands in every count", () => {
    renderDataset("worst");

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Sacola, 1.012 itens",
    );
    expect(summary()).toHaveTextContent(/Itens no subtotal\s*1\.009/);
    expect(screen.getByText("Máximo disponível: 999")).toBeInTheDocument();
  });

  it("sums an eight-digit subtotal in cents and keeps sold-out and unavailable lines out", () => {
    renderDataset("worst");

    expect(screen.getByText(/US\$\s13\.985\.990,01/)).toBeInTheDocument();
    expect(summary()).toHaveTextContent(/Subtotal\s*US\$\s14\.023\.305,96/);
    expect(screen.getByText("Esgotado · fora do subtotal")).toBeInTheDocument();
    expect(screen.getByText("Indisponível · fora do subtotal")).toBeInTheDocument();
  });

  it("lists four changes in full, without a button for one more", () => {
    renderDataset("worst");

    const notice = screen.getByRole("status");
    expect(within(notice).getAllByRole("listitem")).toHaveLength(4);
    expect(within(notice).queryByRole("button", { name: /Mostrar todas/ })).toBeNull();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderDataset("worst");

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("bag page with the other datasets", () => {
  it("shows three of thirteen changes, then reveals the rest and moves focus to the first new one", async () => {
    const user = userEvent.setup();
    renderDataset("changed");
    const notice = screen.getByRole("status");

    expect(within(notice).getAllByRole("listitem")).toHaveLength(3);
    await user.click(
      within(notice).getByRole("button", { name: "Mostrar todas as 13 mudanças" }),
    );

    const items = within(notice).getAllByRole("listitem");
    expect(items).toHaveLength(13);
    expect(items[3]).toHaveFocus();
  });

  it("says nothing can be bought when every line sold out", () => {
    renderDataset("sold-out");

    expect(summary()).toHaveTextContent(
      "Nenhum item da sacola está disponível no momento.",
    );
    expect(summary()).toHaveTextContent(/Subtotal\s*US\$\s0,00/);
  });

  it("speaks in the singular for one line of one unit", () => {
    renderDataset("one");

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Sacola, 1 item",
    );
    expect(screen.getByText("Máximo disponível: 1")).toBeInTheDocument();
  });

  it("renders sixty lines", () => {
    renderDataset("sixty");

    const list = screen.getByRole("list", { name: "Itens da sacola" });
    expect(within(list).getAllByRole("heading", { level: 2 })).toHaveLength(60);
  });

  it("shows the empty state", () => {
    renderDataset("empty");

    expect(
      screen.getByRole("heading", { name: "Sua sacola está vazia" }),
    ).toBeInTheDocument();
  });

  it("accepts only known dataset names", () => {
    expect(isDevBagDataset("worst")).toBe(true);
    expect(isDevBagDataset("sold-out")).toBe(true);
    expect(isDevBagDataset("toString")).toBe(false);
    expect(isDevBagDataset(undefined)).toBe(false);
  });
});

describe("DevBagItems", () => {
  it("never writes the dataset over the saved bag, and brings the saved bag back", async () => {
    const saved = makeBagItem({ quantity: 2 });
    useBagStore.setState({ items: [saved] });
    const stored = window.localStorage.getItem(BAG_STORAGE_KEY);
    const { items } = DEV_BAG_DATASETS.worst();

    const { unmount } = render(<DevBagItems items={items} />);
    expect(useBagStore.getState().items).toHaveLength(items.length);
    useBagStore.getState().setQuantity(903, 4);
    expect(window.localStorage.getItem(BAG_STORAGE_KEY)).toBe(stored);

    unmount();
    await vi.waitFor(() => expect(useBagStore.getState().items).toEqual([saved]));
    expect(window.localStorage.getItem(BAG_STORAGE_KEY)).toBe(stored);
  });
});
