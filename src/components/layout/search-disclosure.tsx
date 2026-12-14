"use client";

import { SearchIcon, XIcon } from "lucide-react";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { type RefObject, Suspense, useEffect, useRef } from "react";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";

/**
 * Search on demand. A native `<details>` keeps it working before hydration
 * and without JavaScript; with JavaScript it also focuses the field and
 * closes:
 * - on Esc, wherever focus is (returning focus to the toggle if it was inside);
 * - when focus or a click leaves it (focus stays where the person put it);
 * - on submit, even for the same search, which does not change the URL;
 * - after navigating.
 * The panel floats under the header, so nothing below shifts.
 *
 * Only the URL sync waits for the URL (see SyncWithUrl): the disclosure itself
 * is in the static shell, so a panel opened while the page is still streaming
 * is not swapped out, with what was typed, when the URL arrives.
 */
export function SearchDisclosure() {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = (returnFocus: boolean) => {
    const details = detailsRef.current;
    if (!details?.open) return;
    details.open = false;
    if (returnFocus) summaryRef.current?.focus();
  };

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const onToggle = () => {
      if (!details.open) return;
      inputRef.current?.focus();
      // `@starting-style` does not fire for <details> content (it is hidden
      // with content-visibility, not display:none), so the entrance runs on
      // WAAPI. Reduced motion keeps only the fade.
      const reduceMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      panelRef.current?.animate?.(
        reduceMotion
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, translate: "0 -0.25rem" },
              { opacity: 1, translate: "0 0" },
            ],
        {
          duration: 200,
          // The --ease-out token from globals.css (WAAPI cannot read var()).
          easing:
            getComputedStyle(document.documentElement)
              .getPropertyValue("--ease-out")
              .trim() || "ease-out",
        },
      );
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        // A search input's first Esc would only clear it; close right away.
        event.preventDefault();
        close(details.contains(document.activeElement));
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!details.contains(event.target as Node)) close(false);
    };
    // `relatedTarget` is null when the window itself loses focus: keep it open.
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (next && !details.contains(next)) close(false);
    };

    details.addEventListener("toggle", onToggle);
    details.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      details.removeEventListener("toggle", onToggle);
      details.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <details ref={detailsRef} className="group">
      <summary
        ref={summaryRef}
        className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-full px-3 text-sm font-medium transition-[background-color,scale] duration-150 ease-out select-none hover:bg-muted active:scale-[0.97] motion-reduce:active:scale-100 [&::-webkit-details-marker]:hidden"
      >
        <SearchIcon aria-hidden="true" className="size-5 group-open:hidden" />
        <XIcon aria-hidden="true" className="hidden size-5 group-open:block" />
        <span className="sr-only md:not-sr-only">
          <span className="group-open:hidden">Buscar</span>
          <span className="hidden group-open:inline">Fechar busca</span>
        </span>
      </summary>

      <div
        ref={panelRef}
        className="absolute inset-x-0 top-full border-b bg-background shadow-lg shadow-black/5"
      >
        <Form
          action="/"
          // Focus goes back to the toggle so it is not lost in the closed
          // panel; a new search then moves it to the results (RouteFocus).
          onSubmit={() => close(true)}
          role="search"
          aria-label="Buscar produtos"
          className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-5"
        >
          <label htmlFor="site-search" className="sr-only">
            Buscar produtos
          </label>
          <input
            ref={inputRef}
            id="site-search"
            name={SEARCH_PARAM.query}
            type="search"
            placeholder="O que você procura?"
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 min-w-0 flex-1 border-b border-input bg-transparent text-xl placeholder:text-muted-foreground focus-visible:border-foreground"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100"
          >
            Buscar
          </button>
        </Form>
      </div>

      {/* useSearchParams needs a Suspense boundary to keep the shell static. */}
      <Suspense fallback={null}>
        <SyncWithUrl detailsRef={detailsRef} inputRef={inputRef} />
      </Suspense>
    </details>
  );
}

/**
 * Keeps the field on the current `?q=` and closes the panel after every
 * navigation. The first read only fills an empty field: the person may
 * already be typing in a panel opened before the URL was known.
 */
function SyncWithUrl({
  detailsRef,
  inputRef,
}: {
  detailsRef: RefObject<HTMLDetailsElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get(SEARCH_PARAM.query) ?? "";
  const location = `${pathname}?${searchParams.toString()}`;
  const previousLocation = useRef<string | null>(null);

  useEffect(() => {
    const isFirstRead = previousLocation.current === null;
    if (previousLocation.current === location) return;
    previousLocation.current = location;

    const input = inputRef.current;
    if (isFirstRead) {
      if (input && !input.value) input.value = query;
      return;
    }
    if (detailsRef.current) detailsRef.current.open = false;
    if (input) input.value = query;
  }, [location, query, detailsRef, inputRef]);

  return null;
}
