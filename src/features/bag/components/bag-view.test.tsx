import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";
import { makeBagItem, makeDressItem } from "@/test/fixtures/bag";
import { makeProduct } from "@/test/fixtures/products";

import type { BagItem, CatalogSnapshot } from "../model/bag";
import { useBagStore } from "../store/bag-store";
import { BagView } from "./bag-view";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), info: vi.fn() } }));

const shirt = makeBagItem({ quantity: 2 });
const dress = makeDressItem();

/** The catalog agrees with what the bag saved: nothing to reconcile. */
const catalog: CatalogSnapshot = {
  83: { price: 29.99, originalPrice: 35.43, stock: 38 },
  180: { price: 49.99, originalPrice: null, stock: 6 },
};

const newArrivals = [makeProduct({ id: 85, title: "Man Plaid Shirt" })];

function setBag(items: BagItem[]) {
  useBagStore.setState({ items, persistenceAvailable: true, changes: [] });
}

function renderView(props: Partial<Parameters<typeof BagView>[0]> = {}) {
  return render(<BagView catalog={catalog} newArrivals={newArrivals} {...props} />);
}

/** Server HTML first, then hydration in the browser, like a real page load. */
function renderHydrated(props: Partial<Parameters<typeof BagView>[0]> = {}) {
  const ui = <BagView catalog={catalog} newArrivals={newArrivals} {...props} />;
  const container = document.createElement("div");
  container.innerHTML = renderToString(ui);
  document.body.appendChild(container);
  const serverHtml = container.innerHTML;
  const view = render(ui, { container, hydrate: true });
  return { ...view, serverHtml };
}

function nameLink(title: string) {
  return screen.getByRole("link", { name: title });
}

describe("BagView", () => {
  beforeEach(() => {
    setBag([]);
  });

  describe("loading", () => {
    it("renders the skeleton on the server and the list once hydrated", async () => {
      setBag([shirt, dress]);

      const { serverHtml } = renderHydrated();

      expect(serverHtml).toContain("Carregando sacola");
      expect(serverHtml).not.toContain("Blue &amp; Black Check Shirt");
      expect(
        await screen.findByRole("list", { name: "Itens da sacola" }),
      ).toBeInTheDocument();
      expect(screen.queryByText("Carregando sacola…")).not.toBeInTheDocument();
    });

    it("never flashes the empty state for someone who has items", () => {
      setBag([shirt]);

      const { serverHtml } = renderHydrated();

      expect(serverHtml).not.toContain("Sua sacola está vazia");
      expect(screen.queryByText("Sua sacola está vazia")).not.toBeInTheDocument();
    });

    it("goes from the skeleton to the empty state when the bag is empty", async () => {
      const { serverHtml } = renderHydrated();

      expect(serverHtml).toContain("Carregando sacola");
      expect(
        await screen.findByRole("heading", { name: "Sua sacola está vazia" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Novidades" })).toBeInTheDocument();
    });
  });

  it("shows the page heading with the unit count, every line and the summary", () => {
    setBag([shirt, dress]);
    renderView();

    expect(
      screen.getByRole("heading", { level: 1, name: "Sacola, 3 itens" }),
    ).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Itens da sacola" });
    expect(within(list).getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Resumo" })).toHaveTextContent(
      /Subtotal\s*US\$\s109,97/,
    );
  });

  describe("reconciliation", () => {
    it("updates the bag to the current catalog and tells what changed", () => {
      setBag([makeBagItem({ price: 24.99, quantity: 5, stock: 38 }), dress]);

      renderView({
        catalog: { ...catalog, 83: { price: 29.99, originalPrice: 35.43, stock: 3 } },
      });

      const notice = screen.getByRole("status");
      expect(notice).toHaveTextContent(
        /O preço de Blue & Black Check Shirt mudou de US\$\s24,99 para US\$\s29,99\./,
      );
      expect(notice).toHaveTextContent("a quantidade passou de 5 para 3");
      expect(useBagStore.getState().items[0]).toMatchObject({
        price: 29.99,
        quantity: 3,
      });
      // 3 × 29,99 + 49,99
      expect(screen.getByRole("region", { name: "Resumo" })).toHaveTextContent(
        /US\$\s139,96/,
      );
    });

    it("keeps a sold-out line visible but out of the subtotal", () => {
      setBag([shirt, dress]);

      renderView({ catalog: { ...catalog, 180: { ...catalog[180], stock: 0 } } });

      expect(
        screen.getByText("Dress Pea esgotou e saiu do subtotal."),
      ).toBeInTheDocument();
      expect(nameLink("Dress Pea")).toBeInTheDocument();
      expect(screen.getByText("Esgotado · fora do subtotal")).toBeInTheDocument();
      expect(screen.getByRole("region", { name: "Resumo" })).toHaveTextContent(
        /Subtotal\s*US\$\s59,98/,
      );
    });

    it("dismisses the notice", async () => {
      const user = userEvent.setup();
      setBag([makeBagItem({ price: 24.99 })]);
      renderView();

      await user.click(screen.getByRole("button", { name: "Fechar aviso" }));

      expect(screen.queryByText("Sua sacola foi atualizada")).not.toBeInTheDocument();
    });

    it("shows the saved prices with a notice when the catalog failed", () => {
      setBag([makeBagItem({ price: 24.99 })]);

      renderView({ catalog: null });

      expect(
        screen.getByText(/Não foi possível confirmar preços e estoque agora/),
      ).toBeInTheDocument();
      expect(useBagStore.getState().items[0].price).toBe(24.99);
      expect(screen.queryByText("Sua sacola foi atualizada")).not.toBeInTheDocument();
    });
  });

  it("warns, discreetly, when the bag cannot be saved in this browser", () => {
    setBag([shirt]);
    useBagStore.setState({ persistenceAvailable: false });

    renderView();

    expect(screen.getByText(/não consegue guardar a sacola/)).toBeInTheDocument();
  });

  it("changes the quantity and announces it", async () => {
    const user = userEvent.setup();
    setBag([shirt]);
    renderView();

    await user.click(
      screen.getByRole("button", {
        name: "Aumentar quantidade de Blue & Black Check Shirt",
      }),
    );

    expect(useBagStore.getState().items[0].quantity).toBe(3);
    expect(
      screen.getByText("Quantidade de Blue & Black Check Shirt: 3"),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Sacola, 3 itens",
    );
  });

  describe("removing a line", () => {
    it("asks first, and Cancelar keeps the line", async () => {
      const user = userEvent.setup();
      setBag([shirt, dress]);
      renderView();
      const remove = screen.getByRole("button", {
        name: "Remover Blue & Black Check Shirt",
      });

      await user.click(remove);
      const dialog = screen.getByRole("alertdialog", {
        name: "Remover Blue & Black Check Shirt da sacola?",
      });
      expect(within(dialog).getByRole("button", { name: "Cancelar" })).toHaveFocus();
      await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));

      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
      expect(useBagStore.getState().items).toHaveLength(2);
      await waitFor(() => expect(remove).toHaveFocus());
    });

    it("removes on Remover, announces it and moves focus to the next line", async () => {
      const user = userEvent.setup();
      setBag([shirt, dress]);
      renderView();

      await user.click(
        screen.getByRole("button", { name: "Remover Blue & Black Check Shirt" }),
      );
      await user.click(screen.getByRole("button", { name: "Remover" }));

      expect(useBagStore.getState().items.map((item) => item.productId)).toEqual([180]);
      expect(
        screen.getByText("Blue & Black Check Shirt removido da sacola"),
      ).toBeInTheDocument();
      await waitFor(() => expect(nameLink("Dress Pea")).toHaveFocus());
    });

    it("moves focus to the previous line when the last one is removed", async () => {
      const user = userEvent.setup();
      setBag([shirt, dress]);
      renderView();

      await user.click(screen.getByRole("button", { name: "Remover Dress Pea" }));
      await user.click(screen.getByRole("button", { name: "Remover" }));

      await waitFor(() => expect(nameLink("Blue & Black Check Shirt")).toHaveFocus());
    });

    it("moves focus to the heading when the bag becomes empty", async () => {
      const user = userEvent.setup();
      setBag([shirt]);
      renderView();

      await user.click(
        screen.getByRole("button", { name: "Remover Blue & Black Check Shirt" }),
      );
      await user.click(screen.getByRole("button", { name: "Remover" }));

      expect(
        screen.getByRole("heading", { name: "Sua sacola está vazia" }),
      ).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(),
      );
    });

    it("drops the reconciliation message of a removed line", async () => {
      const user = userEvent.setup();
      setBag([makeBagItem({ price: 24.99 }), dress]);
      renderView();

      await user.click(
        screen.getByRole("button", { name: "Remover Blue & Black Check Shirt" }),
      );
      await user.click(screen.getByRole("button", { name: "Remover" }));

      expect(screen.queryByText("Sua sacola foi atualizada")).not.toBeInTheDocument();
    });
  });

  describe("emptying the bag", () => {
    it("asks for every unit, empties on confirm and moves focus to the heading", async () => {
      const user = userEvent.setup();
      setBag([shirt, dress]);
      renderView();

      await user.click(screen.getByRole("button", { name: "Esvaziar sacola" }));
      const dialog = screen.getByRole("alertdialog", {
        name: "Remover todos os 3 itens?",
      });
      await user.click(within(dialog).getByRole("button", { name: "Esvaziar sacola" }));

      expect(useBagStore.getState().items).toEqual([]);
      expect(screen.getByText("Sacola esvaziada")).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(),
      );
    });

    it("asks in the singular for one unit and keeps everything on Esc", async () => {
      const user = userEvent.setup();
      setBag([makeBagItem()]);
      renderView();

      await user.click(screen.getByRole("button", { name: "Esvaziar sacola" }));
      expect(
        screen.getByRole("alertdialog", { name: "Remover o item da sacola?" }),
      ).toBeInTheDocument();
      await user.keyboard("{Escape}");

      expect(useBagStore.getState().items).toHaveLength(1);
      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Esvaziar sacola" })).toHaveFocus(),
      );
    });
  });

  it("follows a change made in another tab", () => {
    setBag([shirt]);
    renderView();

    act(() => setBag([shirt, dress]));

    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Sacola, 3 itens",
    );
    expect(nameLink("Dress Pea")).toBeInTheDocument();
  });

  it("has no detectable accessibility violations, full and empty", async () => {
    setBag([shirt, makeDressItem({ status: "sold-out", stock: 0 })]);
    const { container, unmount } = renderView();

    expect(await axe(container)).toHaveNoViolations();

    unmount();
    setBag([]);
    const empty = renderView();

    expect(await axe(empty.container)).toHaveNoViolations();
  });
});
