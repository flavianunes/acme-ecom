import type { CSSProperties } from "react";

import type { ProductSummary } from "../model/product";
import { AnimatedGrid } from "./animated-grid";
import { ProductCard } from "./product-card";

type ProductGridProps = {
  products: ProductSummary[];
  /** Index of the first product added by the current page (cumulative pages). */
  firstNewIndex: number;
  page: number;
  listKey: string;
};

const PRELOADED = 3;
const STAGGER_STEPS = 8;
const STAGGER_TOTAL_MS = 200;

/** Ease-out spread of entrance delays: generous gaps first, then tighter. */
export function enterDelay(step: number) {
  const t = Math.min(Math.max(step, 0), STAGGER_STEPS) / STAGGER_STEPS;
  return Math.round(STAGGER_TOTAL_MS * (1 - (1 - t) ** 2));
}

/**
 * 2 columns on phones, 4 from `md`. The first product is the lead tile
 * (2 × 2 cells from `md`), so with batches of 21 + 20 the rows always close.
 */
export function ProductGrid({
  products,
  firstNewIndex,
  page,
  listKey,
}: ProductGridProps) {
  return (
    <AnimatedGrid
      listKey={listKey}
      page={page}
      className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4"
    >
      {products.map((product, index) => (
        <li
          key={product.id}
          data-product-index={index}
          data-new={index >= firstNewIndex && page > 1 ? "" : undefined}
          style={
            {
              "--enter-delay": `${enterDelay(index - (page > 1 ? firstNewIndex : 0))}ms`,
            } as CSSProperties
          }
          className={index === 0 ? "col-span-2 md:row-span-2" : undefined}
        >
          <ProductCard product={product} lead={index === 0} preload={index < PRELOADED} />
        </li>
      ))}
    </AnimatedGrid>
  );
}
