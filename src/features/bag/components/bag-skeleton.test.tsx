import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";

import { BagSkeleton } from "./bag-skeleton";

describe("BagSkeleton", () => {
  it("keeps the page heading and says the bag is loading", async () => {
    const { container } = render(<BagSkeleton />);

    expect(screen.getByRole("heading", { level: 1, name: "Sacola" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Carregando sacola…");
    expect(await axe(container)).toHaveNoViolations();
  });
});
