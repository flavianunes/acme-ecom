import { describe, expect, it } from "vitest";

import { enterDelay } from "./product-grid";

describe("enterDelay", () => {
  it("decelerates: wide gaps first, then tighter, capped at 200ms", () => {
    const delays = Array.from({ length: 12 }, (_, step) => enterDelay(step));

    expect(delays.slice(0, 5)).toEqual([0, 47, 88, 122, 150]);
    expect(delays[8]).toBe(200);
    expect(delays[11]).toBe(200);
    const gaps = delays.slice(1, 9).map((delay, i) => delay - delays[i]!);
    expect(gaps).toEqual([...gaps].sort((a, b) => b - a));
  });
});
