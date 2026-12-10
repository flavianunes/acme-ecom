import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import { BagLink, bagLinkLabel } from "./bag-link";

describe("bagLinkLabel", () => {
  it.each([
    [undefined, "Sacola"],
    [0, "Sacola, vazia"],
    [1, "Sacola, 1 item"],
    [2, "Sacola, 2 itens"],
  ])("count=%s → %s", (count, label) => {
    expect(bagLinkLabel(count)).toBe(label);
  });
});

describe("BagLink", () => {
  it("shows no count before hydration", () => {
    render(<BagLink />);

    expect(screen.getByRole("link", { name: "Sacola" })).toHaveAttribute(
      "href",
      "/sacola",
    );
    expect(screen.queryByText(/^\d+$/)).not.toBeInTheDocument();
  });

  it("announces the count in the accessible name and shows the visual badge", async () => {
    const { container } = render(<BagLink count={2} />);

    expect(screen.getByRole("link", { name: "Sacola, 2 itens" })).toBeInTheDocument();
    expect(screen.getByText("2")).toHaveAttribute("aria-hidden", "true");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("caps the badge at 99+", () => {
    render(<BagLink count={120} />);

    expect(screen.getByText("99+")).toBeInTheDocument();
  });
});
