"use client";

import { CheckIcon, InfoIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Popover as PopoverPrimitive } from "radix-ui";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { ProductImage } from "@/features/catalog/components/product-image";
import { ProductPrice } from "@/features/catalog/components/product-price";

import { formatCents, itemsLabel } from "../lib/bag-copy";
import { getDiscountPercent } from "../model/bag";
import { type AddFeedback, useBagFeedbackStore } from "../store/bag-feedback-store";
import { selectBagCount, selectSubtotalCents, useBagStore } from "../store/bag-store";

/** How long the popover stays open on its own (paused on hover or focus). */
export const AUTO_CLOSE_MS = 5000;

const STOCK_LIMIT_TITLE = "Você já tem todas as unidades disponíveis";

function titleFor(feedback: AddFeedback) {
  return feedback.result === "added" ? "Adicionado à sacola" : STOCK_LIMIT_TITLE;
}

function announcementFor(feedback: AddFeedback, count: number, subtotalCents: number) {
  const lead =
    feedback.result === "added"
      ? `Adicionado à sacola: ${feedback.product.title}.`
      : `${STOCK_LIMIT_TITLE} de ${feedback.product.title}.`;
  const summary = `Sacola com ${itemsLabel(count)}, subtotal ${formatCents(subtotalCents)}.`;
  // The trailing space alternates, so the same message twice is read twice.
  return `${lead} ${summary}${feedback.id % 2 ? "" : " "}`;
}

const BUTTON =
  "h-11 rounded-full text-sm font-semibold transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100";

/**
 * Confirms an add from the card or the PDP right under the bag icon: the
 * item, the bag's count and subtotal, "Ver sacola" and "Continuar
 * comprando". It never takes focus (the announcement lives in a polite
 * region outside it), sits right after the bag link in the DOM so Tab
 * reaches it next, closes by itself after 5s (paused while the pointer or
 * focus is on it), and on Esc or a click outside. Adding again while it is
 * open swaps the content and restarts the countdown.
 */
export function AddedToBagPopover({ children }: { children: ReactNode }) {
  const feedback = useBagFeedbackStore((state) => state.feedback);
  const dismiss = useBagFeedbackStore((state) => state.dismiss);
  const count = useBagStore(selectBagCount);
  const subtotalCents = useBagStore(selectSubtotalCents);
  const titleId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);
  const budget = useRef({ id: 0, ms: AUTO_CLOSE_MS });
  /** The feedback id the countdown is paused for (a new add resumes it). */
  const [pausedFor, setPausedFor] = useState<number | null>(null);
  const paused = feedback !== null && pausedFor === feedback.id;

  useEffect(() => {
    if (!feedback || paused) return;
    if (budget.current.id !== feedback.id) {
      budget.current = { id: feedback.id, ms: AUTO_CLOSE_MS };
    }
    const { id } = feedback;
    const started = performance.now();
    const timer = window.setTimeout(dismiss, budget.current.ms);
    return () => {
      window.clearTimeout(timer);
      if (budget.current.id === id) {
        budget.current.ms = Math.max(
          0,
          budget.current.ms - (performance.now() - started),
        );
      }
    };
  }, [feedback, paused, dismiss]);

  /** Closing with focus inside sends it back to the bag link, not to the page top. */
  function close() {
    returnFocus.current = contentRef.current?.contains(document.activeElement) ?? false;
    dismiss();
  }

  function pause() {
    if (feedback) setPausedFor(feedback.id);
  }

  function resume() {
    setPausedFor(null);
  }

  return (
    <PopoverPrimitive.Root
      open={feedback !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <PopoverPrimitive.Anchor asChild>
        <div ref={anchorRef}>{children}</div>
      </PopoverPrimitive.Anchor>

      {/* No portal: the content stays right after the bag link in the DOM. */}
      {feedback ? (
        <PopoverPrimitive.Content
          ref={contentRef}
          aria-labelledby={titleId}
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (returnFocus.current) anchorRef.current?.querySelector("a")?.focus();
            returnFocus.current = false;
          }}
          // Focus never moved into it, so focus moving around the page (e.g.
          // Shift+Tab back to the bag link) must not close it; clicks do.
          onFocusOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            // Adding again swaps the content instead of closing and reopening.
            const target = event.target as Element | null;
            if (target?.closest("[data-bag-trigger]")) event.preventDefault();
          }}
          onPointerEnter={pause}
          onPointerLeave={() => {
            if (!contentRef.current?.contains(document.activeElement)) resume();
          }}
          onFocus={pause}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              resume();
          }}
          className="z-50 flex w-[23rem] origin-(--radix-popover-content-transform-origin) flex-col gap-4 rounded-3xl border bg-background p-4 shadow-xl outline-none data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:duration-200 data-[state=open]:ease-out data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:data-[state=closed]:zoom-out-100 motion-reduce:data-[state=open]:zoom-in-100 max-sm:w-[calc(100vw-1rem)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id={titleId} className="flex items-center gap-2 text-sm font-semibold">
              {feedback.result === "added" ? (
                <CheckIcon aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <InfoIcon aria-hidden="true" className="size-4 shrink-0" />
              )}
              {titleFor(feedback)}
            </h2>
            <button
              type="button"
              aria-label="Fechar"
              onClick={close}
              className="-m-2 grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out hover:bg-muted active:scale-[0.94] motion-reduce:active:scale-100"
            >
              <XIcon aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="flex gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
              <ProductImage
                src={feedback.product.image}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-2 mix-blend-multiply"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="line-clamp-2 text-sm font-semibold break-words">
                {feedback.product.title}
              </p>
              <ProductPrice
                product={{
                  price: feedback.product.price,
                  originalPrice: feedback.product.originalPrice,
                  discountPercent: getDiscountPercent(feedback.product),
                }}
              />
            </div>
          </div>

          <p className="flex items-baseline justify-between gap-4 border-t pt-3 text-sm">
            <span className="text-muted-foreground">Sacola · {itemsLabel(count)}</span>
            <span className="font-semibold tabular-nums">
              <span className="sr-only">Subtotal </span>
              {formatCents(subtotalCents)}
            </span>
          </p>

          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <button
              type="button"
              onClick={close}
              className={`${BUTTON} border px-3 whitespace-nowrap hover:bg-muted`}
            >
              Continuar comprando
            </button>
            <Link
              href="/sacola"
              onClick={dismiss}
              className={`${BUTTON} inline-flex items-center justify-center bg-primary px-6 text-primary-foreground hover:bg-primary/85`}
            >
              Ver sacola
            </Link>
          </div>
        </PopoverPrimitive.Content>
      ) : null}

      <p data-testid="added-to-bag-announcement" className="sr-only" aria-live="polite">
        {feedback ? announcementFor(feedback, count, subtotalCents) : ""}
      </p>
    </PopoverPrimitive.Root>
  );
}
