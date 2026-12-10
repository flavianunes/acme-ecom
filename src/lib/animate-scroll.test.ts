import { describe, expect, it } from "vitest";

import { cubicBezier } from "./animate-scroll";

describe("cubicBezier", () => {
  it("is linear for a straight curve", () => {
    const linear = cubicBezier(0, 0, 1, 1);

    expect(linear(0.3)).toBeCloseTo(0.3, 4);
    expect(linear(0.75)).toBeCloseTo(0.75, 4);
  });

  it("matches the CSS `ease` curve", () => {
    // cubic-bezier(0.25, 0.1, 0.25, 1) at 50% of the time is ~80.2% of the way.
    expect(cubicBezier(0.25, 0.1, 0.25, 1)(0.5)).toBeCloseTo(0.8024, 3);
  });

  it("starts at 0, ends at 1 and never goes back", () => {
    const easeInOut = cubicBezier(0.77, 0, 0.175, 1);
    const samples = Array.from({ length: 21 }, (_, index) => easeInOut(index / 20));

    expect(samples[0]).toBe(0);
    expect(samples.at(-1)).toBe(1);
    for (let index = 1; index < samples.length; index++) {
      expect(samples[index]).toBeGreaterThanOrEqual(samples[index - 1]!);
    }
  });
});
