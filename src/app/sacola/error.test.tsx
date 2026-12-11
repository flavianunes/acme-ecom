import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import BagError from "./error";

describe("BagError", () => {
  it("announces the failure, retries on demand and links back to the store", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const { container } = render(<BagError error={new Error("boom")} retry={retry} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível mostrar a sacola",
    );
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Continuar comprando" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
