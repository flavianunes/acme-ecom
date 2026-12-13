import type { Ref } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { itemsLabel } from "../lib/bag-copy";

/**
 * Overline with the unit count and the large "Sacola" page heading. The count
 * is `undefined` until the bag (which only lives in the browser) hydrates.
 * The heading carries the count for screen readers ("Sacola, 3 itens"), so
 * the visual overline is hidden from them. It takes focus after a removal
 * empties the bag.
 */
export function BagHeader({
  count,
  headingRef,
}: {
  count?: number;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const suffix =
    count === undefined ? "" : count === 0 ? ", vazia" : `, ${itemsLabel(count)}`;

  return (
    <header className="flex flex-col gap-2">
      {count === undefined ? (
        <Skeleton aria-hidden="true" className="h-5 w-20" />
      ) : (
        <p
          aria-hidden="true"
          className="text-sm font-medium tracking-widest text-muted-foreground uppercase"
        >
          {count === 0 ? "Nada por aqui ainda" : itemsLabel(count)}
        </p>
      )}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-4xl font-extrabold tracking-tight outline-none md:text-6xl"
      >
        Sacola
        {suffix ? <span className="sr-only">{suffix}</span> : null}
      </h1>
    </header>
  );
}
