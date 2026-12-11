import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { makeBagItem, makeDressItem } from "@/test/fixtures/bag";

import type { BagItem, CatalogSnapshot } from "../model/bag";
import { useBagStore } from "../store/bag-store";
import { DIALOG_EXIT_MS } from "./bag-confirm-dialog";
import { BagView } from "./bag-view";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), info: vi.fn() } }));

const shirt = makeBagItem();
const dress = makeDressItem();
const catalog: CatalogSnapshot = {
  83: { price: 29.99, originalPrice: 35.43, stock: 38 },
  180: { price: 49.99, originalPrice: null, stock: 6 },
};

type FakeAnimation = {
  element: Element;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
  finish: () => void;
};

const originalMatchMedia = window.matchMedia;
let animations: FakeAnimation[];
let reducedMotion: boolean;

/**
 * jsdom has no layout and no Web Animations API: each bag line sits 100px
 * below the previous one, everything else at the top, and `animate` records
 * what it was asked to do.
 */
beforeEach(() => {
  animations = [];
  reducedMotion = false;
  document.documentElement.style.setProperty(
    "--ease-out",
    "cubic-bezier(0.23, 1, 0.32, 1)",
  );
  document.documentElement.style.setProperty(
    "--ease-in-out",
    "cubic-bezier(0.77, 0, 0.175, 1)",
  );
  window.matchMedia = vi.fn(
    (query: string) => ({ matches: reducedMotion, media: query }) as MediaQueryList,
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const index =
      this.tagName === "LI" && this.parentElement
        ? [...this.parentElement.children].indexOf(this)
        : 0;
    return { top: index * 100, left: 0, width: 600, height: 100 } as DOMRect;
  });
  HTMLElement.prototype.animate = vi.fn(function (
    this: HTMLElement,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) {
    let finish = () => {};
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    animations.push({ element: this, keyframes, options, finish });
    return { finished, cancel: vi.fn() } as unknown as Animation;
  }) as unknown as HTMLElement["animate"];
});

afterEach(() => {
  // @ts-expect-error jsdom has no `animate`; the stub goes away with the test.
  delete HTMLElement.prototype.animate;
  document.documentElement.removeAttribute("style");
  window.matchMedia = originalMatchMedia;
});

function setBag(items: BagItem[]) {
  useBagStore.setState({ items, persistenceAvailable: true, changes: [] });
}

async function removeLine(title: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: `Remover ${title}` }));
  await user.click(screen.getByRole("button", { name: "Remover" }));
}

describe("BagView motion", () => {
  it("fades a copy of the removed line out and slides the next one up, after the dialog", async () => {
    setBag([shirt, dress]);
    render(<BagView catalog={catalog} newArrivals={[]} />);

    await removeLine("Blue & Black Check Shirt");

    // The data and the live region do not wait for the animation.
    expect(useBagStore.getState().items.map((item) => item.productId)).toEqual([180]);
    expect(
      screen.getByText("Blue & Black Check Shirt removido da sacola"),
    ).toBeInTheDocument();

    const [ghost, slide] = animations;
    expect(ghost.element.closest("[aria-hidden='true']")).not.toBeNull();
    expect(ghost.element).toHaveProperty("inert", true);
    expect(ghost.element.querySelector("[id]")).toBeNull();
    expect(ghost.keyframes.at(-1)).toMatchObject({ opacity: 0 });
    expect(ghost.options).toMatchObject({ delay: DIALOG_EXIT_MS });

    expect(
      within(slide.element as HTMLElement).getByRole("link", { name: "Dress Pea" }),
    ).toBeInTheDocument();
    expect(slide.keyframes[0]).toEqual({ transform: "translateY(100px)" });
    expect(slide.options).toMatchObject({
      delay: DIALOG_EXIT_MS,
      easing: "cubic-bezier(0.77, 0, 0.175, 1)",
    });

    // Focus lands on the next line even with the motion running.
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Dress Pea" })).toHaveFocus(),
    );

    ghost.finish();
    await waitFor(() => expect(ghost.element.isConnected).toBe(false));
    expect(screen.getAllByRole("link", { name: "Dress Pea" })).toHaveLength(1);
  });

  it("leaves no copy behind when the last line goes and the empty state takes over", async () => {
    setBag([shirt]);
    render(<BagView catalog={catalog} newArrivals={[]} />);

    await removeLine("Blue & Black Check Shirt");

    expect(animations).toEqual([]);
    expect(
      screen.getByRole("heading", { name: "Sua sacola está vazia" }),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 })).toHaveFocus());
  });

  it("does not move anything with prefers-reduced-motion", async () => {
    reducedMotion = true;
    setBag([shirt, dress]);
    render(<BagView catalog={catalog} newArrivals={[]} />);

    await removeLine("Blue & Black Check Shirt");

    expect(animations).toEqual([]);
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Dress Pea" })).toHaveFocus(),
    );
  });

  it("fades the dismissed notice out and moves focus to the heading", async () => {
    const user = userEvent.setup();
    setBag([makeBagItem({ price: 24.99 }), dress]);
    render(<BagView catalog={catalog} newArrivals={[]} />);

    await user.click(screen.getByRole("button", { name: "Fechar aviso" }));

    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    const [ghost] = animations;
    expect(ghost.element).toHaveTextContent("Sua sacola foi atualizada");
    expect(ghost.options).toMatchObject({ delay: 0 });
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });
});
