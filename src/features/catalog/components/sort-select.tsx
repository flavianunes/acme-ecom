"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { setFocusIntent } from "@/components/layout/focus-intent";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

import { SEARCH_PARAM, sortOptionsFor, type SortOption } from "../lib/constants";
import { catalogHref, updateCatalogParams } from "../lib/search-params";
import type { CatalogQuery } from "../model/product";
import { useCatalogTransition } from "./catalog-transition";

type SortSelectProps = {
  query: CatalogQuery;
  /** Current search string, to keep parameters the storefront does not know. */
  search: string;
};

/**
 * A native `<select>` inside a GET form: it works before hydration and
 * without JavaScript (with the "Aplicar" button from `<noscript>`), and uses
 * the platform picker on phones. With JavaScript, changing it navigates in a
 * transition, back to page 1, and keeps focus on the select.
 */
export function SortSelect({ query, search }: SortSelectProps) {
  const router = useRouter();
  const { startTransition } = useCatalogTransition();
  const [value, setValue] = useState(query.sort);

  // Follow the URL (back/forward, links) without re-mounting, so focus stays here.
  const [urlSort, setUrlSort] = useState(query.sort);
  if (urlSort !== query.sort) {
    setUrlSort(query.sort);
    setValue(query.sort);
  }

  return (
    <form action="/" method="get" className="flex items-center gap-2">
      {query.category ? (
        <input type="hidden" name={SEARCH_PARAM.category} value={query.category} />
      ) : null}
      {query.q ? <input type="hidden" name={SEARCH_PARAM.query} value={query.q} /> : null}

      <label htmlFor="catalog-sort" className="text-sm text-muted-foreground">
        Ordenar por
      </label>
      <NativeSelect
        id="catalog-sort"
        name={SEARCH_PARAM.sort}
        value={value}
        onChange={(event) => {
          const sort = event.target.value as SortOption;
          setValue(sort);
          setFocusIntent(null);
          startTransition(() => {
            router.push(catalogHref(updateCatalogParams(search, { sort })), {
              scroll: false,
            });
          });
        }}
        className="[&_select]:h-11 [&_select]:min-w-44 [&_select]:rounded-full [&_select]:pl-4 [&_select]:text-sm"
      >
        {sortOptionsFor(query.q).map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <noscript>
        <button
          type="submit"
          className="h-11 rounded-full border px-4 text-sm font-medium hover:bg-muted"
        >
          Aplicar
        </button>
      </noscript>
    </form>
  );
}
