import Link from "next/link";

import { cn } from "@/lib/utils";

import { ProductCard } from "@/features/catalog/components/product-card";
import type { ProductSummary } from "@/features/catalog/model/product";

const NEW_ARRIVALS_TITLE_ID = "bag-new-arrivals-title";

/**
 * Empty bag: a way back to the products and the newest ones, with quick add.
 * When the customer just removed the last item (`animateIn`), it rises in once
 * the confirmation dialog has faded out; on a page load it is there at once.
 */
export function BagEmpty({
  newArrivals,
  animateIn = false,
}: {
  newArrivals: readonly ProductSummary[];
  animateIn?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-16 md:gap-24",
        animateIn &&
          "transition-[opacity,translate] delay-150 duration-250 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0",
      )}
    >
      <div className="flex flex-col items-start gap-4">
        <h2 className="text-2xl font-extrabold tracking-tight md:text-4xl">
          Sua sacola está vazia
        </h2>
        <p className="max-w-md text-muted-foreground">
          Quando você adicionar um produto, ele aparece aqui.
        </p>
        <Link
          href="/"
          className="mt-2 inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-[background-color,scale] duration-150 [transition-timing-function:ease,var(--ease-out)] hover:bg-primary/85 active:scale-[0.97] motion-reduce:active:scale-100"
        >
          Ver produtos
        </Link>
      </div>

      {newArrivals.length > 0 ? (
        <section aria-labelledby={NEW_ARRIVALS_TITLE_ID} className="flex flex-col gap-6">
          <h2
            id={NEW_ARRIVALS_TITLE_ID}
            className="text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Novidades
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {newArrivals.map((product, index) => (
              <li key={product.id}>
                {/* The first photo is the largest thing on an empty bag. */}
                <ProductCard product={product} headingLevel="h3" preload={index === 0} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
