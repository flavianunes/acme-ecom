import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RouteFocus } from "./route-focus";
import { MAIN_CONTENT_ID } from "./skip-link";

const navigation = vi.hoisted(() => ({ pathname: "/", search: "" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

function Page({ title }: { title?: string }) {
  return (
    <>
      <button type="button">Controle da vitrine</button>
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {title ? <h1>{title}</h1> : <p>Sem título</p>}
      </main>
      <RouteFocus />
    </>
  );
}

describe("RouteFocus", () => {
  beforeEach(() => {
    navigation.pathname = "/";
    navigation.search = "";
  });

  it("não mexe no foco na primeira renderização", () => {
    render(<Page title="Produtos" />);

    expect(document.body).toHaveFocus();
  });

  it("move o foco para o h1 após uma navegação de rota", () => {
    const { rerender } = render(<Page title="Produtos" />);
    screen.getByRole("button", { name: "Controle da vitrine" }).focus();

    navigation.pathname = "/produto/camisa-1-mens-shi-abc-001";
    rerender(<Page title="Camisa" />);

    const heading = screen.getByRole("heading", { level: 1, name: "Camisa" });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("move o foco para o h1 quando só a query muda (filtro, ordem, página)", () => {
    const { rerender } = render(<Page title="Produtos" />);
    screen.getByRole("button", { name: "Controle da vitrine" }).focus();

    navigation.search = "categoria=tops";
    rerender(<Page title="tops" />);

    expect(screen.getByRole("heading", { level: 1, name: "tops" })).toHaveFocus();
  });

  it("usa o main quando a página não tem h1", () => {
    const { rerender } = render(<Page title="Produtos" />);

    navigation.pathname = "/sacola";
    rerender(<Page />);

    expect(screen.getByRole("main")).toHaveFocus();
  });
});
