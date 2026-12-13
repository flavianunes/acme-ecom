import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import type { BagChange } from "../model/bag";
import { BagChangesNotice, INITIAL_CHANGES } from "./bag-changes-notice";

const changes: BagChange[] = [
  {
    type: "price",
    productId: 83,
    title: "Blue & Black Check Shirt",
    from: 24.99,
    to: 29.99,
  },
  { type: "sold-out", productId: 180, title: "Dress Pea" },
];

describe("BagChangesNotice", () => {
  it("lists every change inside a status region", () => {
    render(<BagChangesNotice changes={changes} onDismiss={() => {}} />);
    const status = screen.getByRole("status");

    expect(within(status).getByText("Sua sacola foi atualizada")).toBeInTheDocument();
    expect(within(status).getAllByRole("listitem")).toHaveLength(2);
    expect(status).toHaveTextContent(
      /O preço de Blue & Black Check Shirt mudou de US\$\s24,99 para US\$\s29,99\./,
    );
    expect(status).toHaveTextContent("Dress Pea esgotou e saiu do subtotal.");
  });

  it("keeps an empty status region in the page when nothing changed", () => {
    render(<BagChangesNotice changes={[]} onDismiss={() => {}} />);

    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByRole("status")).toHaveClass("empty:sr-only");
  });

  it("can be dismissed", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<BagChangesNotice changes={changes} onDismiss={onDismiss} />);

    await user.click(screen.getByRole("button", { name: "Fechar aviso" }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <BagChangesNotice changes={changes} onDismiss={() => {}} />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  describe("with more changes than fit at first", () => {
    const many: BagChange[] = Array.from({ length: INITIAL_CHANGES + 3 }, (_, index) => ({
      type: "sold-out",
      productId: index + 1,
      title: `Product ${index + 1}`,
    }));

    function Route({ mode }: { mode: "visible" | "hidden" }) {
      return (
        <>
          <button type="button">Elsewhere</button>
          <Activity mode={mode}>
            <BagChangesNotice changes={many} onDismiss={() => {}} />
          </Activity>
        </>
      );
    }

    it("moves focus to the first new change after revealing the rest", async () => {
      const user = userEvent.setup();
      render(<BagChangesNotice changes={many} onDismiss={() => {}} />);
      expect(screen.getAllByRole("listitem")).toHaveLength(INITIAL_CHANGES);

      await user.click(
        screen.getByRole("button", { name: `Mostrar todas as ${many.length} mudanças` }),
      );

      const items = screen.getAllByRole("listitem");
      expect(items).toHaveLength(many.length);
      expect(items[INITIAL_CHANGES]).toHaveFocus();
    });

    it("does not take focus again when the route is shown again", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Route mode="visible" />);
      await user.click(screen.getByRole("button", { name: /Mostrar todas/ }));
      const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
      elsewhere.focus();

      rerender(<Route mode="hidden" />);
      rerender(<Route mode="visible" />);

      expect(elsewhere).toHaveFocus();
    });
  });
});
