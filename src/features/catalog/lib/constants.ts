/** DummyJSON fashion categories that make up the Acme catalog. */
export const FASHION_CATEGORIES = [
  "mens-shirts",
  "mens-shoes",
  "mens-watches",
  "sunglasses",
  "tops",
  "womens-bags",
  "womens-dresses",
  "womens-jewellery",
  "womens-shoes",
  "womens-watches",
] as const;

export type FashionCategory = (typeof FASHION_CATEGORIES)[number];

export function isFashionCategory(value: string): value is FashionCategory {
  return (FASHION_CATEGORIES as readonly string[]).includes(value);
}

/**
 * "Ver mais" pagination: `?pagina=n` is cumulative. The first batch has 21
 * products (the lead tile takes 4 grid cells, so rows close in 2 and 4
 * columns) and every "Ver mais" adds 20.
 */
export const FIRST_PAGE_SIZE = 21;
export const LOAD_MORE_SIZE = 20;

export const SORT_OPTIONS = [
  { value: "mais-recentes", label: "Mais recentes" },
  { value: "relevancia", label: "Relevância" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "melhor-avaliados", label: "Melhor avaliados" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export const SORT_VALUES = SORT_OPTIONS.map((option) => option.value) as [
  SortOption,
  ...SortOption[],
];

/** Newest first by default ("Novidades"); relevance by default when searching. */
export function defaultSortFor(q: string): SortOption {
  return q ? "relevancia" : "mais-recentes";
}

/**
 * Sort options to offer: relevance only makes sense with a search term, and
 * then it comes first (it is the default).
 */
export function sortOptionsFor(q: string) {
  const others = SORT_OPTIONS.filter((option) => option.value !== "relevancia");
  const relevance = SORT_OPTIONS.filter((option) => option.value === "relevancia");
  return q ? [...relevance, ...others] : others;
}

/** Storefront URL parameter names (in Portuguese, like the routes). */
export const SEARCH_PARAM = {
  category: "categoria",
  sort: "ordem",
  query: "q",
  page: "pagina",
} as const;

export const SEARCH_QUERY_MAX_LENGTH = 100;

/** Cache tag for catalog data (for on-demand revalidation). */
export const CATALOG_CACHE_TAG = "catalog";

/** Fields requested from DummyJSON for the listing (only what the storefront uses). */
export const PRODUCT_SUMMARY_FIELDS = [
  "id",
  "title",
  "price",
  "discountPercentage",
  "rating",
  "thumbnail",
  "category",
  "brand",
  "sku",
  "stock",
  "availabilityStatus",
  "tags",
  "images",
  "meta",
] as const;
