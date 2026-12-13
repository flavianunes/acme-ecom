import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, it } from "vitest";

import { makeProductDetail } from "@/test/fixtures/products";

import type { ProductReview } from "../model/product";
import { INITIAL_REVIEWS, ReviewList } from "./review-list";

const [review] = makeProductDetail().reviews;
const reviews: ProductReview[] = Array.from(
  { length: INITIAL_REVIEWS + 2 },
  (_, index) => ({
    ...review,
    reviewerName: `Reviewer ${index + 1}`,
  }),
);

function Route({ mode }: { mode: "visible" | "hidden" }) {
  return (
    <>
      <button type="button">Elsewhere</button>
      <Activity mode={mode}>
        <ReviewList reviews={reviews} />
      </Activity>
    </>
  );
}

describe("ReviewList", () => {
  it("shows the first reviews and moves focus to the first new one after revealing", async () => {
    const user = userEvent.setup();
    render(<ReviewList reviews={reviews} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(INITIAL_REVIEWS);

    await user.click(
      screen.getByRole("button", {
        name: `Mostrar todas as ${reviews.length} avaliações`,
      }),
    );

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(reviews.length);
    expect(items[INITIAL_REVIEWS]).toHaveFocus();
  });

  it("does not take focus again when the route is shown again", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Route mode="visible" />);
    await user.click(screen.getByRole("button", { name: /Mostrar todas/ }));
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
    elsewhere.focus();

    rerender(<Route mode="hidden" />);
    rerender(<Route mode="visible" />);

    expect(elsewhere).toHaveFocus();
  });
});
