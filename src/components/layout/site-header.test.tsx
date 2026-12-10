import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { axe } from "@/test/axe";

import { SiteHeader } from "./site-header";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("q=vestido"),
}));

describe("SiteHeader", () => {
  it("expõe o landmark banner, o link da home, a busca e a sacola", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Acme, página inicial" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("search", { name: "Buscar produtos" })).toHaveAttribute(
      "action",
      "/",
    );
    expect(screen.getByRole("link", { name: /^Sacola/ })).toHaveAttribute(
      "href",
      "/sacola",
    );
  });

  it("preenche o campo de busca com a query atual", () => {
    render(<SiteHeader />);

    const field = screen.getByRole("searchbox", { name: "Buscar produtos" });
    expect(field).toHaveValue("vestido");
    expect(field).toHaveAttribute("name", "q");
  });

  it("não tem violações de acessibilidade detectáveis", async () => {
    const { container } = render(<SiteHeader />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
