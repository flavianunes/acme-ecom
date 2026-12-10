"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";
import type { Category } from "@/features/catalog/model/product";
import { cn } from "@/lib/utils";

/** `null` is "Novidades" (no category); `undefined` means nothing is active. */
type ActiveCategory = Category["slug"] | null | undefined;

const NOVIDADES = { slug: null, name: "Novidades" } as const;

export function CategoryNavLinks({
  categories,
  active,
}: {
  categories: Category[];
  active?: ActiveCategory;
}) {
  const listRef = useRef<HTMLUListElement>(null);

  // On narrow screens the row scrolls: keep the current category in view.
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <nav aria-label="Categorias" className="mx-auto w-full max-w-7xl">
      <ul
        ref={listRef}
        className="flex [scrollbar-width:none] gap-6 overflow-x-auto px-4 md:justify-center-safe"
      >
        {[NOVIDADES, ...categories].map((category) => {
          const current = active !== undefined && active === category.slug;
          return (
            <li key={category.slug ?? "novidades"} className="shrink-0">
              <Link
                href={category.slug ? `/?${SEARCH_PARAM.category}=${category.slug}` : "/"}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center text-sm whitespace-nowrap transition-colors duration-150",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-foreground after:transition-[scale] after:duration-200 after:ease-out motion-reduce:after:transition-none",
                  current
                    ? "font-semibold text-foreground after:scale-x-100"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {category.name}
              </Link>
            </li>
          );
        })}
      </ul>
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
