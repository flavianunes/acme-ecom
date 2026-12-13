"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { consumeFocusIntent } from "./focus-intent";
import { MAIN_CONTENT_ID } from "./skip-link";

/**
 * Client-side navigations do not move focus like a full page load does, so
 * keyboard and screen reader users would stay on the link or control they just
 * activated. When the route or the query changes (filter, sort, search, page),
 * focus moves to the page `h1` (or to `main`), which is then read from the top.
 * The document title is already announced by the Next.js route announcer.
 * A control can override this with a focus intent (see focus-intent.ts).
 *
 * Two things make the target harder to find than `querySelector("h1")`:
 * - `<Activity>` keeps the previous routes in the DOM, hidden, so the first
 *   match can be an `h1` that cannot take focus. Only visible matches count.
 * - The new route may still be streaming its `<Suspense>` fallback. Until the
 *   target shows up, `main` is observed; the observer is dropped as soon as the
 *   target is found or on the next navigation.
 */
export function RouteFocus() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const location = search ? `${pathname}?${search}` : pathname;
  const previousLocation = useRef(location);

  useEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;

    const main = document.getElementById(MAIN_CONTENT_ID);
    const intent = consumeFocusIntent();
    if (intent?.selector === null) return;

    const selector = intent?.selector ?? "h1";
    const scope: ParentNode = intent ? document : (main ?? document);
    const origin = document.activeElement;

    // Focus only moves if the person has not moved it themselves meanwhile.
    const focusIsUntouched = () => {
      const active = document.activeElement;
      return active === origin || active === document.body || active === main;
    };

    const focusTarget = () => {
      const target = findVisible(scope, selector);
      if (!target) return false;
      if (focusIsUntouched()) focusElement(target, !intent);
      return true;
    };

    if (focusTarget() || !main) return;

    // Without an intent, `main` holds focus while the h1 streams in, so focus
    // does not stay on a link of the page that was left.
    if (!intent) focusElement(main, true);

    const observer = new MutationObserver(() => {
      if (focusTarget()) observer.disconnect();
    });
    observer.observe(main, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "hidden", "class"],
    });
    return () => observer.disconnect();
  }, [location]);

  return null;
}

function focusElement(element: HTMLElement, programmatic: boolean) {
  if (programmatic && !element.hasAttribute("tabindex"))
    element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: programmatic });
}

function findVisible(scope: ParentNode, selector: string) {
  for (const element of scope.querySelectorAll<HTMLElement>(selector)) {
    if (isVisible(element)) return element;
  }
  return null;
}

function isVisible(element: HTMLElement) {
  if (typeof element.checkVisibility === "function") return element.checkVisibility();
  // jsdom has no checkVisibility: look for a hidden ancestor instead.
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.hidden || getComputedStyle(node).display === "none") return false;
  }
  return true;
}
