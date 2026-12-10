import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

describe("SkipLink", () => {
  it("é a primeira parada do Tab e aponta para o conteúdo principal", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SkipLink />
        <button type="button">Outro controle</button>
      </>,
    );

    await user.tab();

    const link = screen.getByRole("link", { name: "Pular para o conteúdo" });
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute("href", `#${MAIN_CONTENT_ID}`);
  });
});
