"use client";

import { SearchIcon, XIcon } from "lucide-react";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";

type SearchDisclosureProps = {
  /** Current `?q=`, to prefill the field. */
  query?: string;
  /** Changes on every navigation, so the panel closes after it. */
  locationKey?: string;
};

/**
 * Search on demand. A native `<details>` keeps it working before hydration
 * and without JavaScript; with JavaScript it also focuses the field, closes
 * on Esc (returning focus to the toggle), on outside clicks and after
 * navigating. The panel floats under the header, so nothing below shifts.
 */
export function SearchDisclosure({ query = "", locationKey }: SearchDisclosureProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const close = (returnFocus: boolean) => {
      if (!details.open) return;
      details.open = false;
      if (returnFocus) summaryRef.current?.focus();
    };
    const onToggle = () => {
      if (details.open) inputRef.current?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        // A search input's first Esc would only clear it; close right away.
        event.preventDefault();
        close(true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!details.contains(event.target as Node)) close(false);
    };

    details.addEventListener("toggle", onToggle);
    details.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      details.removeEventListener("toggle", onToggle);
      details.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (detailsRef.current) detailsRef.current.open = false;
  }, [locationKey]);

  return (
    <details ref={detailsRef} className="group">
      <summary
        ref={summaryRef}
        className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-full px-3 text-sm font-medium transition-[background-color,transform] duration-150 ease-out select-none hover:bg-muted active:scale-[0.97] [&::-webkit-details-marker]:hidden"
      >
        <SearchIcon aria-hidden="true" className="size-5 group-open:hidden" />
        <XIcon aria-hidden="true" className="hidden size-5 group-open:block" />
        <span className="sr-only sm:not-sr-only">
          <span className="group-open:hidden">Buscar</span>
          <span className="hidden group-open:inline">Fechar busca</span>
        </span>
      </summary>

      <div className="absolute inset-x-0 top-full border-b bg-background shadow-lg shadow-black/5 transition-[opacity,translate] duration-200 ease-out starting:-translate-y-1 starting:opacity-0">
        <Form
          action="/"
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
            defaultValue={query}
            key={query}
            placeholder="O que você procura?"
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 min-w-0 flex-1 border-b border-input bg-transparent text-xl placeholder:text-muted-foreground focus-visible:border-foreground"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform duration-150 ease-out active:scale-[0.97]"
          >
            Buscar
          </button>
        </Form>
      </div>
    </details>
  );
}

/** Wires the disclosure to the URL (needs a Suspense boundary). */
export function SearchDisclosureFromUrl() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return (
    <SearchDisclosure
      query={searchParams.get(SEARCH_PARAM.query) ?? ""}
      locationKey={`${pathname}?${searchParams.toString()}`}
    />
  );
}
