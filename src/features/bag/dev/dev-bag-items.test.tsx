import { act, cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeBagItem } from "@/test/fixtures/bag";

import { BagView } from "../components/bag-view";
import { useBagStore } from "../store/bag-store";
import { DevBagItems } from "./dev-bag-items";
import { DEV_BAG_DATASETS } from "./fixtures";

const saved = makeBagItem({ quantity: 1 });

describe("DevBagItems", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useBagStore.setState({ items: [saved], changes: [], persistenceAvailable: true });
  });

  afterEach(() => {
    // Unmount while timers are still fake, so the saved bag is given back
    // before the next test.
    cleanup();
    act(() => vi.runAllTimers());
    vi.useRealTimers();
  });

  it("keeps the reconciled dataset and its notice under Strict Mode", () => {
    const { items, catalog } = DEV_BAG_DATASETS.changed();
    render(
      <StrictMode>
        <DevBagItems items={items} />
        <BagView catalog={catalog} newArrivals={[]} />
      </StrictMode>,
    );
    act(() => vi.runAllTimers());

    const state = useBagStore.getState();
    expect(state.changes.length).toBeGreaterThan(0);
    expect(state.items.map((item) => item.price)).toEqual(
      items.map((item) => catalog[item.productId].price),
    );
    expect(screen.getByText("Sua sacola foi atualizada")).toBeInTheDocument();
  });

  it("gives the saved bag back after unmounting", () => {
    const { items } = DEV_BAG_DATASETS.one();
    const { unmount } = render(
      <StrictMode>
        <DevBagItems items={items} />
      </StrictMode>,
    );
    act(() => vi.runAllTimers());
    expect(useBagStore.getState().items).toEqual(items);

    unmount();
    act(() => vi.runAllTimers());

    expect(useBagStore.getState().items).toEqual([saved]);
  });
});
