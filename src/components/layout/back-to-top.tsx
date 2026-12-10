"use client";

import { ArrowUpIcon } from "lucide-react";

import { MAIN_CONTENT_ID } from "./skip-link";

/** Scrolls back up and moves focus to the main content, like the skip link. */
export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        document.getElementById(MAIN_CONTENT_ID)?.focus({ preventScroll: true });
      }}
      className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-primary-foreground/30 px-4 text-sm font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-primary-foreground/10 active:scale-[0.97] motion-reduce:active:scale-100"
    >
      <ArrowUpIcon aria-hidden="true" className="size-4" />
      Voltar ao topo
    </button>
  );
}
