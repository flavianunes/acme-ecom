import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BagLink } from "@/components/layout/bag-link";
import { axe } from "@/test/axe";

import type { BagProduct } from "../model/bag";
import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { useBagStore } from "../store/bag-store";
import { AddedToBagPopover, AUTO_CLOSE_MS } from "./added-to-bag-popover";

const dress: BagProduct = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: 60.73,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 6,
};

const glasses: BagProduct = {
  ...dress,
  productId: 157,
  sku: "SUN-FAS-PAR-157",
  slug: "party-glasses",
  title: "Party Glasses",
  price: 19.99,
  originalPrice: null,
};

function renderHeader() {
  return render(
    <>
      <nav aria-label="Atalhos da loja">
        <AddedToBagPopover>
          <BagLink count={3} />
        </AddedToBagPopover>
      </nav>
      <main>
        <button type="button" data-bag-trigger>
          Adicionar outro
        </button>
        <p>Fora do popover</p>
      </main>
    </>,
  );
}

/** What `useAddToBag` does: add to the bag, then publish the result. */
function add(product: BagProduct, result: "added" | "stock-limit" = "added") {
  act(() => {
    if (result === "added") useBagStore.getState().add(product);
    useBagFeedbackStore.getState().show(product, result);
  });
}

const popover = () => screen.queryByRole("dialog");

describe("AddedToBagPopover", () => {
  beforeEach(() => {
    useBagStore.setState({ items: [] });
    useBagFeedbackStore.setState({ feedback: null });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the added item, the bag total and the actions", () => {
    useBagStore.setState({ items: [{ ...glasses, quantity: 2, status: "available" }] });
    renderHeader();

    add(dress);

    const dialog = screen.getByRole("dialog", { name: "Adicionado à sacola" });
    expect(within(dialog).getByText("Dress Pea")).toBeInTheDocument();
    expect(within(dialog).getByText("US$ 49,99")).toBeInTheDocument();
    expect(within(dialog).getByText("Sacola · 3 itens")).toBeInTheDocument();
    expect(within(dialog).getByText("US$ 89,97")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: "Ver sacola" })).toHaveAttribute(
      "href",
      "/sacola",
    );
    expect(
      within(dialog).getByRole("button", { name: "Continuar comprando" }),
    ).toBeInTheDocument();
  });

  it("says so when every unit in stock is already in the bag", () => {
    renderHeader();

    add(dress, "stock-limit");

    expect(
      screen.getByRole("dialog", { name: "Você já tem todas as unidades disponíveis" }),
    ).toBeInTheDocument();
  });

  it("opens without moving focus", () => {
    renderHeader();
    const trigger = screen.getByRole("button", { name: "Adicionar outro" });
    trigger.focus();

    add(dress);

    expect(popover()).toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("announces the item and the bag total in a polite region that is always there", () => {
    renderHeader();
    const region = screen.getByTestId("added-to-bag-announcement");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toBeEmptyDOMElement();

    add(dress);

    expect(region).toHaveTextContent(
      "Adicionado à sacola: Dress Pea. Sacola com 1 item, subtotal US$ 49,99.",
    );
    expect(popover()).not.toContainElement(region);
  });

  it("closes by itself after 5 seconds", () => {
    vi.useFakeTimers();
    renderHeader();
    add(dress);

    act(() => vi.advanceTimersByTime(AUTO_CLOSE_MS - 100));
    expect(popover()).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(200));
    expect(popover()).not.toBeInTheDocument();
  });

  it("stays open while the pointer is on it, then finishes the countdown", () => {
    vi.useFakeTimers();
    renderHeader();
    add(dress);
    act(() => vi.advanceTimersByTime(2000));

    fireEvent.pointerEnter(screen.getByRole("dialog"));
    act(() => vi.advanceTimersByTime(AUTO_CLOSE_MS * 2));
    expect(popover()).toBeInTheDocument();

    fireEvent.pointerLeave(screen.getByRole("dialog"));
    act(() => vi.advanceTimersByTime(2900));
    expect(popover()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(200));
    expect(popover()).not.toBeInTheDocument();
  });

  it("stays open while focus is inside it", () => {
    vi.useFakeTimers();
    renderHeader();
    add(dress);

    act(() => screen.getByRole("link", { name: "Ver sacola" }).focus());
    act(() => vi.advanceTimersByTime(AUTO_CLOSE_MS * 2));

    expect(popover()).toBeInTheDocument();
  });

  it("is the next Tab stop after the bag link", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);
    screen.getByRole("link", { name: /^Sacola/ }).focus();

    await user.tab();

    expect(screen.getByRole("dialog")).toContainElement(
      document.activeElement as HTMLElement,
    );
  });

  it("lets Tab leave it in page order instead of looping inside", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);
    act(() => screen.getByRole("link", { name: "Ver sacola" }).focus());

    await user.tab();

    expect(screen.getByRole("button", { name: "Adicionar outro" })).toHaveFocus();
    expect(popover()).toBeInTheDocument();
  });

  it("goes back to the bag link with Shift+Tab from its first control", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);
    act(() => screen.getByRole("button", { name: "Fechar" }).focus());

    await user.tab({ shift: true });

    expect(screen.getByRole("link", { name: /^Sacola/ })).toHaveFocus();
  });

  it("closes on Escape and gives focus back to the bag link if it was inside", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);
    act(() => screen.getByRole("link", { name: "Ver sacola" }).focus());

    await user.keyboard("{Escape}");

    expect(popover()).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Sacola/ })).toHaveFocus();
  });

  it("closes on Escape even when focus is elsewhere on the page", async () => {
    const user = userEvent.setup();
    renderHeader();
    const trigger = screen.getByRole("button", { name: "Adicionar outro" });
    trigger.focus();
    add(dress);

    await user.keyboard("{Escape}");

    expect(popover()).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes on a click outside, but not on another add button", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);

    await user.click(screen.getByRole("button", { name: "Adicionar outro" }));
    expect(popover()).toBeInTheDocument();

    await user.click(screen.getByText("Fora do popover"));
    expect(popover()).not.toBeInTheDocument();
  });

  it("closes with Continuar comprando", async () => {
    const user = userEvent.setup();
    renderHeader();
    add(dress);

    await user.click(screen.getByRole("button", { name: "Continuar comprando" }));

    expect(popover()).not.toBeInTheDocument();
  });

  it("swaps the content and restarts the countdown when something else is added", () => {
    vi.useFakeTimers();
    renderHeader();
    add(dress);
    const first = screen.getByRole("dialog");
    act(() => vi.advanceTimersByTime(4000));

    add(glasses);
    act(() => vi.advanceTimersByTime(4000));

    expect(screen.getByRole("dialog")).toBe(first);
    expect(within(first).getByText("Party Glasses")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1100));
    expect(popover()).not.toBeInTheDocument();
  });

  it("shows the next product's photo after one that failed to load", () => {
    renderHeader();
    add({ ...dress, image: "https://cdn.dummyjson.com/product-images/missing/1.webp" });
    const dialog = screen.getByRole("dialog");
    fireEvent.error(dialog.querySelector("img")!);
    expect(dialog.querySelector("img")).toBeNull();

    add(glasses);

    expect(dialog.querySelector("img")).toBeInTheDocument();
  });

  it("lets a right-to-left name wrap in its own direction", () => {
    renderHeader();

    add({ ...dress, title: "فستان كتان مطرز يدويًا" });

    expect(screen.getByText("فستان كتان مطرز يدويًا")).toHaveAttribute("dir", "auto");
  });

  describe("leaving", () => {
    let finishLeave: () => void;

    beforeEach(() => {
      // jsdom runs no transitions: stand in for the 150ms fade-out.
      HTMLElement.prototype.getAnimations = function () {
        if (!this.hasAttribute("data-leaving")) return [];
        const finished = new Promise<Animation>((resolve) => {
          finishLeave = () => resolve({} as Animation);
        });
        return [{ finished } as Animation];
      };
    });

    afterEach(() => {
      delete (HTMLElement.prototype as Partial<HTMLElement>).getAnimations;
    });

    it("fades out inert, then leaves the page", async () => {
      renderHeader();
      add(dress);
      const dialog = screen.getByRole("dialog");

      act(() => useBagFeedbackStore.getState().dismiss());

      expect(dialog).toHaveAttribute("data-leaving");
      expect(dialog).toHaveAttribute("inert");
      expect(within(dialog).getByText("Dress Pea")).toBeInTheDocument();

      await act(async () => finishLeave());
      expect(dialog).not.toBeInTheDocument();
    });

    it("turns back around when something is added while it fades out", async () => {
      renderHeader();
      add(dress);
      const dialog = screen.getByRole("dialog");
      act(() => useBagFeedbackStore.getState().dismiss());
      const staleLeave = finishLeave;

      add(glasses);

      expect(screen.getByRole("dialog")).toBe(dialog);
      expect(dialog).not.toHaveAttribute("data-leaving");
      expect(dialog).not.toHaveAttribute("inert");
      expect(within(dialog).getByText("Party Glasses")).toBeInTheDocument();

      await act(async () => staleLeave());
      expect(screen.getByRole("dialog")).toBe(dialog);
    });

    it("gives focus back to the bag link before it fades out", async () => {
      const user = userEvent.setup();
      renderHeader();
      add(dress);
      act(() => screen.getByRole("link", { name: "Ver sacola" }).focus());

      await user.keyboard("{Escape}");

      expect(screen.getByRole("dialog", { hidden: true })).toHaveAttribute("inert");
      expect(screen.getByRole("link", { name: /^Sacola/ })).toHaveFocus();
    });
  });

  it("has no detectable accessibility violations when open", async () => {
    const { container } = renderHeader();
    add(dress);

    expect(await axe(container)).toHaveNoViolations();
  });
});
