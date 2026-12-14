"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";
import type { Category } from "@/features/catalog/model/product";
import { cn } from "@/lib/utils";

/** `null` is "Novidades" (no category); `undefined` means nothing is active. */
type ActiveCategory = Category["slug"] | null | undefined;

const NOVIDADES = { slug: null, name: "Novidades" } as const;

/**
 * One underline that slides to the current category (spatial consistency:
 * it travels from the previous one) instead of one fading out while another
 * grows. GPU only: a 1px bar moved with translateX and stretched with scaleX.
 * The weight stays the same for every link, so switching never shifts the row.
 */
export function CategoryNavLinks({
  categories,
  active,
}: {
  categories: Category[];
  active?: ActiveCategory;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const indicator = indicatorRef.current;
    if (!row || !indicator) return;

    const place = () => {
      const current = row.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "1";
      indicator.style.transform = `translateX(${current.offsetLeft}px) scaleX(${current.offsetWidth})`;
    };

    place();
    // On narrow screens the row scrolls: keep the current category in view.
    row
      .querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    // Animate only moves after the first placement (no slide in from 0).
    const frame = requestAnimationFrame(() => indicator.setAttribute("data-ready", ""));

    // Web font swaps and resizes change link widths.
    window.addEventListener("resize", place);
    void document.fonts?.ready.then(place);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
    };
  }, [active]);

  return (
    <nav aria-label="Categorias" className="mx-auto w-full max-w-7xl">
      {/* `py-1.5` is room for the 5px focus ring, which the scroll container
          would clip; `-my-1.5` keeps the header height. */}
      <div
        ref={rowRef}
        className="relative -my-1.5 flex [scrollbar-width:none] overflow-x-auto px-4 py-1.5 md:justify-center-safe"
      >
        <ul className="flex shrink-0 gap-6">
          {[NOVIDADES, ...categories].map((category) => {
            const current = active !== undefined && active === category.slug;
            return (
              <li key={category.slug ?? "novidades"} className="shrink-0">
                <Link
                  href={
                    category.slug ? `/?${SEARCH_PARAM.category}=${category.slug}` : "/"
                  }
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-[ease]",
                    current
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {category.name}
                </Link>
              </li>
            );
          })}
        </ul>
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-0 h-0.5 w-px origin-left bg-foreground opacity-0 data-ready:transition-[transform,opacity] data-ready:duration-250 data-ready:ease-in-out motion-reduce:transition-none!"
        />
      </div>
    </nav>
  );
}

/** Reads the current category from the URL (needs a Suspense boundary). */
export function CategoryNav({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  let active: ActiveCategory;
  if (pathname === "/" && !searchParams.get(SEARCH_PARAM.query)) {
    const slug = searchParams.get(SEARCH_PARAM.category);
    active = categories.find((category) => category.slug === slug)?.slug ?? null;
  }

  return <CategoryNavLinks categories={categories} active={active} />;
}
