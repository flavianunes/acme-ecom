/** Most products in "Você também pode gostar". */
export const RELATED_PRODUCTS_LIMIT = 4;

/** Longest meta description before search engines cut it. */
export const META_DESCRIPTION_MAX_LENGTH = 160;

/** Cache tag of a single product (for on-demand revalidation). */
export function productCacheTag(id: number) {
  return `product-${id}`;
}
