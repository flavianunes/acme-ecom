import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import Home from "./page";

describe("Home", () => {
  it("renderiza o título sem violações de acessibilidade", async () => {
    const { container } = render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Produtos" }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
