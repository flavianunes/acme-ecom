"use client";

import { InfoIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { describeChange } from "../lib/bag-copy";
import type { BagChange } from "../model/bag";

/** Changes listed before "Mostrar todas" (a bag left for weeks can have dozens). */
export const INITIAL_CHANGES = 3;

/**
 * What reconciliation with the catalog changed (price, quantity cut to the
 * stock, sold out, left the catalog). The status region stays in the page even
 * when empty, so screen readers announce the changes when they arrive.
 * Only the first few are listed (and announced) at first; the button reveals
 * the rest and moves focus to the first new one, in the click itself (an
 * effect would run again when `<Activity>` shows the route again).
 * `onDismiss` receives the panel, which the page fades out in place.
 */
export function BagChangesNotice({
  changes,
  onDismiss,
}: {
  changes: readonly BagChange[];
  onDismiss: (panel: HTMLElement) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstNewRef = useRef<HTMLLIElement>(null);
  const [expanded, setExpanded] = useState(false);
  // A new set of changes starts collapsed again.
  if (expanded && changes.length === 0) setExpanded(false);
  // Hiding a single change behind a button would cost more than showing it.
  const collapsed = !expanded && changes.length > INITIAL_CHANGES + 1;
  const shown = collapsed ? changes.slice(0, INITIAL_CHANGES) : changes;
  const hidden = changes.length - shown.length;

  const expand = () => {
    flushSync(() => setExpanded(true));
    firstNewRef.current?.focus();
  };

  return (
    // Empty, it leaves the flow (sr-only) so the column gap does not push the
    // list below the summary; the live region itself stays in the DOM.
    <div role="status" className="empty:sr-only">
      {changes.length > 0 ? (
        <div
          ref={panelRef}
          className="flex gap-3 rounded-2xl border bg-background p-4 md:p-5"
        >
          <InfoIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="font-semibold">Sua sacola foi atualizada</p>
            <ul className="flex flex-col gap-1 text-sm break-words text-muted-foreground">
              {shown.map((change, index) => (
                <li
                  key={`${change.type}-${change.productId}`}
                  ref={index === INITIAL_CHANGES ? firstNewRef : undefined}
                  tabIndex={index === INITIAL_CHANGES ? -1 : undefined}
                >
                  {describeChange(change)}
                </li>
              ))}
            </ul>
            {hidden > 0 ? (
              <button
                type="button"
                onClick={expand}
                className="-ml-3 min-h-11 w-fit rounded-full px-3 text-left text-sm font-medium underline underline-offset-4 transition-colors duration-150 ease-[ease] hover:text-muted-foreground"
              >
                Mostrar todas as {changes.length} mudanças
              </button>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => {
              if (panelRef.current) onDismiss(panelRef.current);
            }}
            className="-m-2 grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-150 [transition-timing-function:ease,var(--ease-out)] hover:bg-muted active:scale-[0.94] motion-reduce:active:scale-100"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
