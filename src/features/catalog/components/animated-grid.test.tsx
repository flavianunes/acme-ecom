import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnimatedGrid } from "./animated-grid";

function Grid({ listKey, page }: { listKey: string; page: number }) {
  return (
    <AnimatedGrid listKey={listKey} page={page}>
      <li>Item</li>
    </AnimatedGrid>
  );
}

describe("AnimatedGrid", () => {
  it("does not animate the first render (no LCP delay)", () => {
    render(<Grid listKey="a" page={1} />);

    expect(screen.getByRole("list")).toHaveAttribute("data-animate", "none");
  });

  it("animates everything when filter or sort change, and only new items on Ver mais", () => {
    const { rerender } = render(<Grid listKey="a" page={1} />);

    rerender(<Grid listKey="b" page={1} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-animate", "all");

    rerender(<Grid listKey="b" page={2} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-animate", "new");

    rerender(<Grid listKey="b" page={1} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-animate", "none");
  });
});
