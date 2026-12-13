import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import NotFound, { metadata } from "./not-found";

describe("NotFound", () => {
  it("says the page was not found and links back to the storefront", async () => {
    const { container } = render(<NotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Página não encontrada" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver a vitrine" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("names the page in the document title", () => {
    expect(metadata.title).toBe("Página não encontrada");
  });
});
