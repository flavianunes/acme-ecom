import { normalizeText } from "@/lib/slugify";

import type { CatalogPage, CatalogQuery, ProductSummary } from "../model/product";
import { FIRST_PAGE_SIZE, LOAD_MORE_SIZE, type SortOption } from "./constants";

type Ranked = { product: ProductSummary; score: number; index: number };

export type PageSizes = { first: number; more: number };

const DEFAULT_SIZES: PageSizes = { first: FIRST_PAGE_SIZE, more: LOAD_MORE_SIZE };

/**
 * Search score: every term must appear in the title, brand or tags (case and
 * diacritic insensitive). Terms found in the title weigh more, so "relevance"
 * lists products with the term in their name first.
 * Returns `null` when the product does not match.
 */
function searchScore(product: ProductSummary, terms: string[]) {
  if (terms.length === 0) return 0;

  const title = normalizeText(product.title);
  const others = normalizeText([product.brand ?? "", ...product.tags].join(" "));

  let score = 0;
  for (const term of terms) {
    if (title.includes(term)) score += 2;
    else if (others.includes(term)) score += 1;
    else return null;
  }
  return score;
}

const comparators: Record<SortOption, (a: Ranked, b: Ranked) => number> = {
  // ISO dates compare correctly as strings.
  "mais-recentes": (a, b) => b.product.createdAt.localeCompare(a.product.createdAt),
  relevancia: (a, b) => b.score - a.score,
  "menor-preco": (a, b) => a.product.price - b.product.price,
  "maior-preco": (a, b) => b.product.price - a.product.price,
  "melhor-avaliados": (a, b) => b.product.rating - a.product.rating,
};

/** How many products pages 1…`page` show together. */
export function visibleCount(page: number, sizes: PageSizes = DEFAULT_SIZES) {
  return page < 1 ? 0 : sizes.first + (page - 1) * sizes.more;
}

export function countPages(total: number, sizes: PageSizes = DEFAULT_SIZES) {
  if (total === 0) return 0;
  return 1 + Math.max(0, Math.ceil((total - sizes.first) / sizes.more));
}

/**
 * Filters, searches, sorts and paginates the catalog in memory (pure function).
 * Pages are cumulative ("Ver mais"): page n returns every product up to it.
 * A page past the end is clamped to the last one. Ties keep the API order.
 */
export function queryCatalog(
  products: readonly ProductSummary[],
  query: CatalogQuery,
  sizes: PageSizes = DEFAULT_SIZES,
): CatalogPage {
  const terms = normalizeText(query.q).split(" ").filter(Boolean);
  const compare = comparators[query.sort];

  const ranked: Ranked[] = [];
  products.forEach((product, index) => {
    if (query.category && product.category !== query.category) return;
    const score = searchScore(product, terms);
    if (score === null) return;
    ranked.push({ product, score, index });
  });

  ranked.sort((a, b) => compare(a, b) || a.index - b.index);

  const total = ranked.length;
  const pageCount = countPages(total, sizes);
  const page = Math.min(query.page, Math.max(pageCount, 1));
  const items = ranked.slice(0, visibleCount(page, sizes)).map(({ product }) => product);

  return { items, total, page, pageCount, hasMore: items.length < total };
}
