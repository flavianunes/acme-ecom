/** Selector for the link of the product at `index` in the grid (0-based). */
export function productItemSelector(index: number) {
  return `[data-product-index="${index}"] h2 a`;
}
