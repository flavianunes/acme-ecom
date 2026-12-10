import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import StorefrontError from "./error";

describe("StorefrontError", () => {
  it("announces the failure and retries on demand", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const { container } = render(
      <StorefrontError error={new Error("boom")} retry={retry} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não foi possível carregar os produtos",
    );
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});
