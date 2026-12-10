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
 */
export function RouteFocus() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const location = search ? `${pathname}?${search}` : pathname;
  const previousLocation = useRef(location);

  useEffect(() => {
    if (previousLocation.current === location) return;
    previousLocation.current = location;

    const intent = consumeFocusIntent();
    if (intent) {
      if (intent.selector) document.querySelector<HTMLElement>(intent.selector)?.focus();
      return;
    }

    const main = document.getElementById(MAIN_CONTENT_ID);
    const heading = main?.querySelector<HTMLElement>("h1");
    const target = heading ?? main;
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [location]);

  return null;
}
