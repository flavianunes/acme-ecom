"use client";

import { InfoIcon, XIcon } from "lucide-react";

import { describeChange } from "../lib/bag-copy";
import type { BagChange } from "../model/bag";

/**
 * What reconciliation with the catalog changed (price, quantity cut to the
 * stock, sold out, left the catalog). The status region stays in the page even
 * when empty, so screen readers announce the changes when they arrive.
 */
export function BagChangesNotice({
  changes,
  onDismiss,
}: {
  changes: readonly BagChange[];
  onDismiss: () => void;
}) {
  return (
    <div role="status">
      {changes.length > 0 ? (
        <div className="flex gap-3 rounded-2xl border bg-background p-4 md:p-5">
          <InfoIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="font-semibold">Sua sacola foi atualizada</p>
            <ul className="flex flex-col gap-1 text-sm break-words text-muted-foreground">
              {changes.map((change) => (
                <li key={`${change.type}-${change.productId}`}>
                  {describeChange(change)}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={onDismiss}
            className="-m-2 grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out hover:bg-muted active:scale-[0.94] motion-reduce:active:scale-100"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
