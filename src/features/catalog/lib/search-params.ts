import { z } from "zod";

import type { CatalogQuery } from "../model/product";
import {
  defaultSortFor,
  FASHION_CATEGORIES,
  SEARCH_PARAM,
  SEARCH_QUERY_MAX_LENGTH,
  SORT_VALUES,
} from "./constants";

/** Shape of the `searchParams` Next.js passes to pages. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

/**
 * Every field has `.catch`: a missing or invalid value falls back to the
 * default instead of breaking the page (`?categoria=xyz` → all, `?pagina=abc` → 1).
 * The default sort depends on the search term, so it is resolved after parsing.
 */
const catalogQuerySchema = z.object({
  category: z.enum(FASHION_CATEGORIES).nullable().catch(null),
  sort: z.enum(SORT_VALUES).nullable().catch(null),
  q: z
    .string()
    .transform((value) =>
      value.trim().replace(/\s+/g, " ").slice(0, SEARCH_QUERY_MAX_LENGTH),
    )
    .catch(""),
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).catch(1),
});

export const DEFAULT_CATALOG_QUERY: CatalogQuery = {
  category: null,
  sort: defaultSortFor(""),
  q: "",
  page: 1,
};

export type SearchParamsInput = RawSearchParams | URLSearchParams | string;

export function toURLSearchParams(raw: SearchParamsInput) {
  if (typeof raw === "string" || raw instanceof URLSearchParams)
    return new URLSearchParams(raw);

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value !== undefined) params.append(key, value);
  }
  return params;
}

export function parseCatalogQuery(raw: SearchParamsInput): CatalogQuery {
  const params = toURLSearchParams(raw);
  // Repeated parameter (?pagina=1&pagina=2): the first one wins.
  const parsed = catalogQuerySchema.parse({
    category: params.get(SEARCH_PARAM.category),
    sort: params.get(SEARCH_PARAM.sort),
    q: params.get(SEARCH_PARAM.query),
    page: params.get(SEARCH_PARAM.page),
  });

  // Relevance without a search term has nothing to rank: fall back to newest.
  const sort =
    parsed.sort && !(parsed.sort === "relevancia" && !parsed.q)
      ? parsed.sort
      : defaultSortFor(parsed.q);

  return { ...parsed, sort };
}

/**
 * Applies a storefront state change on top of the current parameters,
 * keeping the ones the storefront does not know (e.g. `utm_*`). Default values
 * are removed from the URL (the default sort depends on the resulting search
 * term). Changing category, sort or search resets to page 1.
 */
export function updateCatalogParams(
  current: SearchParamsInput,
  patch: Partial<CatalogQuery>,
) {
  const params = toURLSearchParams(current);

  const set = (key: string, value: string | null) => {
    if (value) params.set(key, value);
    else params.delete(key);
  };

  if ("category" in patch) set(SEARCH_PARAM.category, patch.category ?? null);
  if ("sort" in patch) set(SEARCH_PARAM.sort, patch.sort ?? null);
  if ("q" in patch) set(SEARCH_PARAM.query, patch.q?.trim() || null);

  const q = params.get(SEARCH_PARAM.query) ?? "";
  const sort = params.get(SEARCH_PARAM.sort);
  if (sort === defaultSortFor(q) || (sort === "relevancia" && !q)) {
    params.delete(SEARCH_PARAM.sort);
  }

  if ("page" in patch) {
    set(SEARCH_PARAM.page, patch.page && patch.page > 1 ? String(patch.page) : null);
  } else if ("category" in patch || "sort" in patch || "q" in patch) {
    params.delete(SEARCH_PARAM.page);
  }

  return params;
}

/** `"/"` or `"/?categoria=tops&pagina=2"`. */
export function catalogHref(params: URLSearchParams) {
  const search = params.toString();
  return search ? `/?${search}` : "/";
}
