"use client";

import { useLayoutEffect, useRef, useState } from "react";

import type { ProductSummary } from "@/features/catalog/model/product";
import { formatCount } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";

import { type BagItem, type CatalogSnapshot, countItems } from "../model/bag";
import { useLeaveAnimation } from "../hooks/use-leave-animation";
import { useBagStore } from "../store/bag-store";
import {
  type BagConfirmation,
  BagConfirmDialog,
  DIALOG_EXIT_MS,
} from "./bag-confirm-dialog";
import { BagChangesNotice } from "./bag-changes-notice";
import { BagEmpty } from "./bag-empty";
import { BagHeader } from "./bag-header";
import { BagLineItem, lineNameId } from "./bag-line-item";
import { BagNote } from "./bag-note";
import {
  BAG_COLUMNS_CLASS,
  BAG_LIST_COLUMN_CLASS,
  BAG_PAGE_CLASS,
  BagListSkeleton,
  BagSummarySkeleton,
} from "./bag-skeleton";
import { BagSummary } from "./bag-summary";

/** Focus target meaning "the page heading" (the bag became empty). */
const HEADING = "heading";

type BagViewProps = {
  /** Current prices and stock, or `null` when the catalog failed to load. */
  catalog: CatalogSnapshot | null;
  /** Newest products, suggested when the bag is empty. */
  newArrivals: readonly ProductSummary[];
};

/**
 * The bag page body. The bag only exists in this browser, so the server (and
 * the hydration pass) render the skeleton; the list or the empty state only
 * appear once the saved bag is readable, so someone with items never sees
 * "Sua sacola está vazia" flash by. Right after that, the bag is reconciled
 * once with the catalog and what changed is shown and announced.
 */
export function BagView({ catalog, newArrivals }: BagViewProps) {
  const hydrated = useHydrated();
  const items = useBagStore((state) => state.items);
  const persistenceAvailable = useBagStore((state) => state.persistenceAvailable);
  const changes = useBagStore((state) => state.changes);
  const dismissChanges = useBagStore((state) => state.dismissChanges);
  const reconcile = useBagStore((state) => state.reconcile);
  const setQuantity = useBagStore((state) => state.setQuantity);
  const remove = useBagStore((state) => state.remove);
  const clear = useBagStore((state) => state.clear);

  const [announcement, setAnnouncement] = useState("");
  const [confirmation, setConfirmation] = useState<BagConfirmation | null>(null);
  /** The customer emptied the bag here (not on load or in another tab). */
  const [emptiedHere, setEmptiedHere] = useState(false);
  const { scopeRef, layerRef, leave } = useLeaveAnimation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** Where focus goes when the dialog closes: the trigger, a line or the heading. */
  const focusTarget = useRef<HTMLElement | string | null>(null);
  const reconciled = useRef(false);

  // Once per visit, before paint, so the saved (possibly outdated) prices
  // never show. The store keeps what changed for the notice.
  useLayoutEffect(() => {
    if (!hydrated || !catalog || reconciled.current) return;
    reconciled.current = true;
    reconcile(catalog);
  }, [hydrated, catalog, reconcile]);

  function changeQuantity(item: BagItem, quantity: number) {
    const result = setQuantity(item.productId, quantity);
    if (result.quantity !== item.quantity) {
      setAnnouncement(`Quantidade de ${item.title}: ${formatCount(result.quantity)}`);
    }
  }

  function requestConfirmation(next: BagConfirmation, trigger: HTMLElement) {
    focusTarget.current = trigger;
    setConfirmation(next);
  }

  function confirm() {
    if (!confirmation) return;
    if (confirmation.kind === "clear") {
      focusTarget.current = HEADING;
      setEmptiedHere(true);
      clear();
      setAnnouncement("Sacola esvaziada");
    } else {
      const { item } = confirmation;
      const index = items.findIndex((line) => line.productId === item.productId);
      const next = items[index + 1] ?? items[index - 1];
      focusTarget.current = next ? lineNameId(next.productId) : HEADING;
      // The motion waits for the dialog to fade out, so it is seen.
      if (next) {
        const line = document.getElementById(lineNameId(item.productId))?.closest("li");
        leave(line ?? null, { delay: DIALOG_EXIT_MS });
      } else {
        setEmptiedHere(true);
      }
      remove(item.productId);
      setAnnouncement(`${item.title} removido da sacola`);
    }
    setConfirmation(null);
  }

  /** The dismiss button goes away with the notice, so focus goes to the heading. */
  function dismissNotice(panel: HTMLElement) {
    leave(panel);
    dismissChanges();
    headingRef.current?.focus();
  }

  /**
   * The dialog has no Radix trigger (it is shared by every line), so focus is
   * placed here: back on the button that opened it, or, after a removal, on
   * the next line's name or the heading.
   */
  function onDialogCloseAutoFocus(event: Event) {
    event.preventDefault();
    const target = focusTarget.current;
    focusTarget.current = null;
    const element =
      typeof target !== "string"
        ? target
        : target === HEADING
          ? headingRef.current
          : document.getElementById(target);
    element?.focus();
  }

  const count = countItems(items);
  const empty = hydrated && items.length === 0;

  return (
    <div ref={scopeRef} className={BAG_PAGE_CLASS}>
      <BagHeader count={hydrated ? count : undefined} headingRef={headingRef} />

      {empty ? (
        <BagEmpty newArrivals={newArrivals} animateIn={emptiedHere} />
      ) : (
        <div className={BAG_COLUMNS_CLASS}>
          <div className={BAG_LIST_COLUMN_CLASS}>
            {/* Leaving copies fade out here, under the lines that slide up. */}
            <div
              ref={layerRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            />
            {/* Rendered from the first paint, so its content is announced. */}
            <BagChangesNotice changes={changes} onDismiss={dismissNotice} />
            {hydrated ? (
              <>
                {catalog === null ? (
                  <BagNote>
                    Não foi possível confirmar preços e estoque agora. Os valores são os
                    de quando você adicionou os produtos.
                  </BagNote>
                ) : null}
                {persistenceAvailable ? null : (
                  <BagNote>
                    Este navegador não consegue guardar a sacola, então ela fica só até
                    você fechar a página.
                  </BagNote>
                )}
                <ul
                  aria-label="Itens da sacola"
                  className="flex flex-col divide-y border-y"
                >
                  {items.map((item) => (
                    <BagLineItem
                      key={item.productId}
                      item={item}
                      onQuantityChange={(quantity) => changeQuantity(item, quantity)}
                      onRemove={(trigger) =>
                        requestConfirmation({ kind: "remove", item }, trigger)
                      }
                    />
                  ))}
                </ul>
                <button
                  type="button"
                  data-bag-shift
                  onClick={(event) =>
                    requestConfirmation({ kind: "clear", count }, event.currentTarget)
                  }
                  className="-ml-3 h-11 w-fit rounded-full px-3 text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors duration-150 ease-[ease] hover:text-foreground"
                >
                  Esvaziar sacola
                </button>
              </>
            ) : (
              <BagListSkeleton />
            )}
          </div>
          {hydrated ? <BagSummary items={items} /> : <BagSummarySkeleton />}
        </div>
      )}

      <BagConfirmDialog
        confirmation={confirmation}
        onCancel={() => setConfirmation(null)}
        onConfirm={confirm}
        onCloseAutoFocus={onDialogCloseAutoFocus}
      />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
