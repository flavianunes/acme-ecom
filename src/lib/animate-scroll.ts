/**
 * Programmatic horizontal scroll with our own curve and duration. Native
 * `behavior: "smooth"` picks both itself (~450ms for one photo, ~780ms for
 * three in Chrome), which is slow for UI and ignores the motion tokens.
 */

type Easing = (progress: number) => number;

/** CSS `cubic-bezier(x1, y1, x2, y2)` as a function of time (0–1 → 0–1). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const coord = (a1: number, a2: number, t: number) =>
    3 * (1 - t) ** 2 * t * a1 + 3 * (1 - t) * t ** 2 * a2 + t ** 3;
  const slopeX = (t: number) =>
    3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t ** 2 * (1 - x2);

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Newton's method, then bisection when the slope is too flat.
    let t = x;
    for (let i = 0; i < 8; i++) {
      const error = coord(x1, x2, t) - x;
      if (Math.abs(error) < 1e-6) return coord(y1, y2, t);
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      const value = coord(x1, x2, t);
      if (Math.abs(value - x) < 1e-6) break;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return coord(y1, y2, t);
  };
}

/** Reads a `cubic-bezier(...)` motion token from `:root` (e.g. `--ease-in-out`). */
export function easingFromToken(name: string): Easing | null {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name);
  const numbers = /cubic-bezier\(([^)]+)\)/.exec(value)?.[1]?.split(",").map(Number);
  if (!numbers || numbers.length !== 4 || numbers.some(Number.isNaN)) return null;
  const [x1, y1, x2, y2] = numbers as [number, number, number, number];
  return cubicBezier(x1, y1, x2, y2);
}

/**
 * Animates `element.scrollLeft` to `to`. Scroll snapping is paused while it
 * runs (it would fight every frame) and restored at the end. Returns a
 * function that stops the animation where it is.
 */
export function animateScrollLeft(
  element: HTMLElement,
  to: number,
  { duration, easing }: { duration: number; easing: Easing },
): () => void {
  const from = element.scrollLeft;
  const snap = element.style.scrollSnapType;
  let frame = 0;
  let start: number | null = null;

  const finish = () => {
    cancelAnimationFrame(frame);
    element.style.scrollSnapType = snap;
  };

  element.style.scrollSnapType = "none";
  const step = (now: number) => {
    start ??= now;
    const progress = Math.min(1, (now - start) / duration);
    element.scrollLeft = from + (to - from) * easing(progress);
    if (progress < 1) frame = requestAnimationFrame(step);
    else finish();
  };
  frame = requestAnimationFrame(step);

  return finish;
}
