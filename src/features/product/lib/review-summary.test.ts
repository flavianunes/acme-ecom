import { describe, expect, it } from "vitest";

import { reviewCountLabel } from "./review-summary";

describe("reviewCountLabel", () => {
  it("uses the singular only for one review", () => {
    expect(reviewCountLabel(1)).toBe("1 avaliação");
    expect(reviewCountLabel(0)).toBe("0 avaliações");
    expect(reviewCountLabel(3)).toBe("3 avaliações");
  });
});
