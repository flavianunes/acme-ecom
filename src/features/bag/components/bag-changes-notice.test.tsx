import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import type { BagChange } from "../model/bag";
import { BagChangesNotice } from "./bag-changes-notice";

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
});
