import { ShoppingBagIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatCount } from "@/lib/format";

export function bagLinkLabel(count: number | undefined) {
  if (count === undefined) return "Sacola";
  if (count === 0) return "Sacola, vazia";
  return `Sacola, ${formatCount(count)} ${count === 1 ? "item" : "itens"}`;
}

type BagLinkProps = {
  /**
   * Item count. `undefined` until the bag (persisted in the browser) has
   * hydrated, so the server HTML never renders a count.
   */
  count?: number;
};

export function BagLink({ count }: BagLinkProps) {
  const showBadge = count !== undefined && count > 0;

  return (
    <Button asChild variant="ghost" className="relative h-11 gap-2 px-3">
      <Link href="/sacola" aria-label={bagLinkLabel(count)}>
        <ShoppingBagIcon aria-hidden="true" className="size-5" />
        {/* The space after it is not rendered in the flex row, but keeps the
            text "Sacola 2" (not "Sacola2"), so the visible label matches the
            accessible name. */}
        <span aria-hidden="true" className="hidden md:inline">
          Sacola
        </span>{" "}
        {showBadge ? (
          <span
            aria-hidden="true"
            className="absolute top-1 left-6 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs leading-5 font-semibold text-primary-foreground tabular-nums transition-[opacity,scale] duration-150 ease-out md:static starting:scale-90 starting:opacity-0 motion-reduce:starting:scale-100"
          >
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
