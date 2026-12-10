import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { axe } from "@/test/axe";
import { makeProductDetail } from "@/test/fixtures/products";

import { ProductReviews } from "./product-reviews";

const { rating, reviews } = makeProductDetail();

describe("ProductReviews", () => {
  it("shows the average, the count and each review", () => {
    render(<ProductReviews rating={rating} reviews={reviews} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Avaliações" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3,6")).toBeInTheDocument();
    expect(screen.getByText("2 avaliações")).toBeInTheDocument();

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText("Waste of money!")).toBeInTheDocument();
    expect(within(items[0]).getByText("Nota 1,0 de 5")).toHaveClass("sr-only");
    expect(within(items[0]).getByText("30 de abril de 2025")).toHaveAttribute(
      "datetime",
      "2025-04-30T09:41:02.053Z",
    );
  });

  it("never shows a reviewer e-mail", () => {
    const { container } = render(<ProductReviews rating={rating} reviews={reviews} />);

    expect(container.textContent).not.toContain("@");
  });

  it("skips an empty comment", () => {
    render(<ProductReviews rating={4} reviews={[{ ...reviews[0], comment: "" }]} />);

    expect(screen.getByText("1 avaliação")).toBeInTheDocument();
    expect(screen.getByRole("listitem").querySelectorAll("p")).toHaveLength(2);
  });

  it("has an empty state", () => {
    render(<ProductReviews rating={0} reviews={[]} />);

    expect(
      screen.getByText("Este produto ainda não tem avaliações."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ProductReviews rating={rating} reviews={reviews} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
