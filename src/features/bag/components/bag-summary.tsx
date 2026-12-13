import Link from "next/link";

import { formatCount } from "@/lib/format";

import { formatCents } from "../lib/bag-copy";
import {
  type BagItem,
  countSubtotalItems,
  getSavingsCents,
  getSubtotalCents,
} from "../model/bag";

const TITLE_ID = "bag-summary-title";

/**
 * Secondary text on this `bg-muted` panel: `text-muted-foreground` falls to
 * 4.3:1 here (under WCAG AA's 4.5:1); the foreground at 60% reads as muted at
 * about 5:1.
 */
const SECONDARY_TEXT = "text-foreground/60";

/**
 * Item count, subtotal and savings, from the lines that can be bought (sold-out
 * and unavailable lines are left out). There is no checkout button: checkout
 * is out of scope. When every line is sold out or unavailable, it says so
 * instead of leaving a bare US$ 0,00.
 */
export function BagSummary({ items }: { items: readonly BagItem[] }) {
  const savingsCents = getSavingsCents(items);
  const billableCount = countSubtotalItems(items);

  return (
    <section
      aria-labelledby={TITLE_ID}
      data-bag-shift
      className="flex flex-col gap-6 rounded-3xl bg-muted p-6 md:p-8 lg:sticky lg:top-24"
    >
      <h2 id={TITLE_ID} className="text-xl font-extrabold tracking-tight">
        Resumo
      </h2>
      <dl className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <dt className={SECONDARY_TEXT}>Itens no subtotal</dt>
          <dd className="tabular-nums">{formatCount(billableCount)}</dd>
        </div>
        {savingsCents > 0 ? (
          <div className="flex items-baseline justify-between gap-4">
            <dt className={SECONDARY_TEXT}>Você economiza</dt>
            <dd className="font-medium text-emerald-700 tabular-nums">
              {formatCents(savingsCents)}
            </dd>
          </div>
        ) : null}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-foreground/10 pt-4">
          <dt className="font-semibold">Subtotal</dt>
          <dd className="text-2xl font-extrabold tracking-tight tabular-nums">
            {formatCents(getSubtotalCents(items))}
          </dd>
        </div>
      </dl>
      {items.length > 0 && billableCount === 0 ? (
        <p className="text-sm font-semibold">
          Nenhum item da sacola está disponível no momento.
        </p>
      ) : null}
      <p className={`text-sm ${SECONDARY_TEXT}`}>
        Frete e pagamento são calculados no checkout.
      </p>
      <Link
        href="/"
        className="inline-flex h-12 items-center justify-center rounded-full border border-foreground/15 bg-background px-6 font-semibold transition-[background-color,scale] duration-150 [transition-timing-function:ease,var(--ease-out)] hover:bg-background/70 active:scale-[0.97] motion-reduce:active:scale-100"
      >
        Continuar comprando
      </Link>
    </section>
  );
}
