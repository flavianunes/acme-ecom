"use client";

import { useCallback, useLayoutEffect, useRef } from "react";

/** Marks the elements that slide into the space a leaving element frees. */
export const SHIFT_ATTRIBUTE = "data-bag-shift";

/** The leaving copy fades out a bit faster than the rest closes the gap. */
const LEAVE_MS = 200;
const SHIFT_MS = 250;

type PendingShift = {
  tops: Map<HTMLElement, number>;
  delay: number;
  easing: string;
};

/** A `cubic-bezier(...)` motion token from `:root` (e.g. `--ease-out`). */
function motionToken(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Leaves a fading, inert copy of `element` where it was, in `layer`, so the
 * real one can be removed from the data right away.
 */
function leaveGhost(
  element: HTMLElement,
  layer: HTMLElement,
  { delay, easing }: { delay: number; easing: string },
) {
  const rect = element.getBoundingClientRect();
  const origin = layer.getBoundingClientRect();
  const ghost = element.cloneNode(true) as HTMLElement;
  // The copy must not answer to ids, tests or the next shift.
  for (const node of [ghost, ...ghost.querySelectorAll<HTMLElement>("[id]")]) {
    node.removeAttribute("id");
  }
  ghost.removeAttribute(SHIFT_ATTRIBUTE);
  ghost.inert = true;
  Object.assign(ghost.style, {
    position: "absolute",
    top: `${rect.top - origin.top}px`,
    left: `${rect.left - origin.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: "0",
  });
  layer.append(ghost);

  const animation = ghost.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "scale(0.98)" },
    ],
    { duration: LEAVE_MS, delay, easing, fill: "both" },
  );
  const drop = () => ghost.remove();
  animation.finished.then(drop, drop);
}

/**
 * Removing a bag line or dismissing the changes notice would make everything
 * below it jump up. `leave(element)`, called right before the state change
 * that removes `element`, fades a copy of it out in place and slides the
 * elements marked with `SHIFT_ATTRIBUTE` from where they were to where they
 * land (FLIP, transform only). The data changes at once, so focus, live
 * regions and totals never wait for the animation.
 *
 * `delay` holds the motion until something on top of it (the confirmation
 * dialog) has faded out. With `prefers-reduced-motion`, or where the Web
 * Animations API is missing, nothing moves.
 */
export function useLeaveAnimation() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const pending = useRef<PendingShift | null>(null);
  const running = useRef(new WeakMap<HTMLElement, Animation>());

  const leave = useCallback((element: HTMLElement | null, { delay = 0 } = {}) => {
    const scope = scopeRef.current;
    const layer = layerRef.current;
    if (!scope || !layer || !element || typeof element.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const easeOut = motionToken("--ease-out");
    const easeInOut = motionToken("--ease-in-out");
    if (!easeOut || !easeInOut) return;

    // Where they are now, mid-slide included, so a second leave carries on
    // from what is on screen.
    const tops = new Map<HTMLElement, number>();
    for (const shifting of scope.querySelectorAll<HTMLElement>(`[${SHIFT_ATTRIBUTE}]`)) {
      if (shifting !== element) tops.set(shifting, shifting.getBoundingClientRect().top);
    }
    pending.current = { tops, delay, easing: easeInOut };
    leaveGhost(element, layer, { delay, easing: easeOut });
  }, []);

  // Runs after the commit that removed the element: measure, then invert.
  useLayoutEffect(() => {
    const shift = pending.current;
    if (!shift) return;
    pending.current = null;
    for (const [element, before] of shift.tops) {
      if (!element.isConnected) continue;
      running.current.get(element)?.cancel();
      const offset = before - element.getBoundingClientRect().top;
      if (Math.abs(offset) < 1) continue;
      running.current.set(
        element,
        element.animate(
          [{ transform: `translateY(${offset}px)` }, { transform: "none" }],
          {
            duration: SHIFT_MS,
            delay: shift.delay,
            easing: shift.easing,
            fill: "backwards",
          },
        ),
      );
    }
  });

  return { scopeRef, layerRef, leave };
}
