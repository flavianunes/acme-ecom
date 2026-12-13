"use client";

import { CheckIcon, InfoIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { Popover as PopoverPrimitive } from "radix-ui";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { ProductImage } from "@/features/catalog/components/product-image";
import { ProductPrice } from "@/features/catalog/components/product-price";

import { formatCents, itemsLabel } from "../lib/bag-copy";
import { getDiscountPercent } from "../model/bag";
import { type AddFeedback, useBagFeedbackStore } from "../store/bag-feedback-store";
import { selectBagCount, selectSubtotalCents, useBagStore } from "../store/bag-store";

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Elements Tab can reach inside `root`, in document order. */
function tabbables(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (element) => !element.closest("[inert], [hidden], [aria-hidden='true']"),
  );
}

/** How long the popover stays open on its own (paused on hover or focus). */
export const AUTO_CLOSE_MS = 5000;

/**
 * The fade-out takes 150ms; this only catches a leave whose transitions never
 * report back (a background tab, a browser without `getAnimations`).
 */
const LEAVE_FALLBACK_MS = 300;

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

/** Hover changes only color (plain `ease`); the press scales on `--ease-out`. */
const PRESS_TRANSITION =
  "transition-[background-color,scale] duration-150 [transition-timing-function:ease,var(--ease-out)]";

const BUTTON = `h-11 rounded-full text-sm font-semibold ${PRESS_TRANSITION} active:scale-[0.97] motion-reduce:active:scale-100`;

/**
 * Grows out of the bag icon (Radix's transform origin) with a fade, 200ms in
 * and 150ms out on `--ease-out`. Transitions rather than keyframes: an add
 * while it is fading out turns it around from where it is instead of
 * restarting from nothing. Reduced motion keeps only the fade.
 */
const MOTION =
  "origin-(--radix-popover-content-transform-origin) transition-[opacity,scale] duration-200 ease-out starting:opacity-0 motion-safe:starting:scale-95 data-leaving:opacity-0 data-leaving:duration-150 motion-safe:data-leaving:scale-95";

/** Calls `done` once the element's running transitions have finished. */
function afterTransitions(element: HTMLElement | null, done: () => void) {
  const running = element?.getAnimations?.() ?? [];
  if (running.length === 0) {
    done();
    return () => {};
  }
  let cancelled = false;
  const finish = () => {
    if (!cancelled) done();
    cancelled = true;
  };
  const fallback = window.setTimeout(finish, LEAVE_FALLBACK_MS);
  void Promise.allSettled(running.map((animation) => animation.finished)).then(finish);
  return () => {
    cancelled = true;
    window.clearTimeout(fallback);
  };
}

/**
 * Confirms an add from the card or the PDP right under the bag icon: the
 * item, the bag's count and subtotal, "Ver sacola" and "Continuar
 * comprando". It never takes focus (the announcement lives in a polite
 * region outside it), sits right after the bag link in the DOM so Tab
 * reaches it next, closes by itself after 5s (paused while the pointer or
 * focus is on it), and on Esc or a click outside. Adding again while it is
 * open swaps the content and restarts the countdown, with no motion of its
 * own: adds can come several in a second, and the count and subtotal are data
 * being read. The popover staying put is the acknowledgment.
 */
export function AddedToBagPopover({ children }: { children: ReactNode }) {
  const feedback = useBagFeedbackStore((state) => state.feedback);
  const dismiss = useBagFeedbackStore((state) => state.dismiss);
  const count = useBagStore(selectBagCount);
  const subtotalCents = useBagStore(selectSubtotalCents);
  const titleId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const budget = useRef({ id: 0, ms: AUTO_CLOSE_MS });
  /** The feedback id the countdown is paused for (a new add resumes it). */
  const [pausedFor, setPausedFor] = useState<number | null>(null);
  const paused = feedback !== null && pausedFor === feedback.id;
  /**
   * What the popover shows: the latest feedback, kept through the fade-out
   * after a dismiss (the store forgets it at once).
   */
  const [shown, setShown] = useState(feedback);
  if (feedback !== null && feedback !== shown) setShown(feedback);
  const leaving = feedback === null && shown !== null;

  // Unmount once the fade-out ends. A new add before that clears `leaving`,
  // which cancels this and turns the transition back around.
  useEffect(() => {
    if (!leaving) return;
    return afterTransitions(contentRef.current, () => setShown(null));
  }, [leaving]);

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

  /**
   * Closing with focus inside sends it back to the bag link right away: the
   * popover turns inert while it fades out, which would drop focus to the
   * page top.
   */
  function close() {
    if (contentRef.current?.contains(document.activeElement)) {
      anchorRef.current?.querySelector("a")?.focus();
    }
    dismiss();
  }

  function pause() {
    if (feedback) setPausedFor(feedback.id);
  }

  function resume() {
    setPausedFor(null);
  }

  /**
   * Radix loops Tab inside the popover. It is a non-modal note that sits in
   * the page's tab order, so Tab off its last control goes on to the page
   * and Shift+Tab off its first goes back to the bag link.
   */
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    const content = event.currentTarget;
    const inside = tabbables(content);
    const edge = event.shiftKey ? inside[0] : inside.at(-1);
    if (document.activeElement !== edge) return;

    const target = event.shiftKey
      ? anchorRef.current?.querySelector<HTMLElement>("a")
      : tabbables(document.body).find(
          (element) =>
            !content.contains(element) &&
            content.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    target.focus();
  }

  return (
    <PopoverPrimitive.Root
      open={shown !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <PopoverPrimitive.Anchor asChild>
        <div ref={anchorRef}>{children}</div>
      </PopoverPrimitive.Anchor>

      {/* No portal: the content stays right after the bag link in the DOM. */}
      {shown ? (
        <PopoverPrimitive.Content
          ref={contentRef}
          data-leaving={leaving ? "" : undefined}
          inert={leaving}
          aria-labelledby={titleId}
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={8}
          onOpenAutoFocus={(event) => event.preventDefault()}
          // `close` already moved focus where it belongs.
          onCloseAutoFocus={(event) => event.preventDefault()}
          // Focus never moved into it, so focus moving around the page (e.g.
          // Shift+Tab back to the bag link) must not close it; clicks do.
          onFocusOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            // Adding again swaps the content instead of closing and reopening.
            const target = event.target as Element | null;
            if (target?.closest("[data-bag-trigger]")) event.preventDefault();
          }}
          onKeyDown={onKeyDown}
          onPointerEnter={pause}
          onPointerLeave={() => {
            if (!contentRef.current?.contains(document.activeElement)) resume();
          }}
          onFocus={pause}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              resume();
          }}
          // Scrolls instead of running off a short screen (phone on its side, zoom).
          className={`z-50 flex max-h-(--radix-popover-content-available-height) w-[23rem] flex-col gap-4 overflow-y-auto overscroll-contain rounded-3xl border bg-background p-4 shadow-xl outline-none max-sm:w-[calc(100vw-1rem)] ${MOTION}`}
        >
          {/* Top-aligned: the stock-limit title wraps on a phone, and the icon
              and the close button stay with its first line. */}
          <div className="flex items-start justify-between gap-2">
            <h2
              id={titleId}
              className="flex items-start gap-2 py-1 text-sm font-semibold"
            >
              {shown.result === "added" ? (
                <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              ) : (
                <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              )}
              {titleFor(shown)}
            </h2>
            <button
              type="button"
              aria-label="Fechar"
              onClick={close}
              className={`-m-2 grid size-11 shrink-0 place-items-center rounded-full ${PRESS_TRANSITION} hover:bg-muted active:scale-[0.94] motion-reduce:active:scale-100`}
            >
              <XIcon aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="flex gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
              {/* Keyed: a photo that failed must not keep the next product on the fallback. */}
              <ProductImage
                key={shown.product.image}
                src={shown.product.image}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-2 mix-blend-multiply"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              {/* `dir="auto"`: an Arabic or Hebrew name wraps in its own order. */}
              <p dir="auto" className="line-clamp-2 text-sm font-semibold break-words">
                {shown.product.title}
              </p>
              <ProductPrice
                product={{
                  price: shown.product.price,
                  originalPrice: shown.product.originalPrice,
                  discountPercent: getDiscountPercent(shown.product),
                }}
              />
            </div>
          </div>

          <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-t pt-3 text-sm">
            <span className="text-muted-foreground">Sacola · {itemsLabel(count)}</span>
            <span className="font-semibold whitespace-nowrap tabular-nums">
              <span className="sr-only">Subtotal </span>
              {formatCents(subtotalCents)}
            </span>
          </p>

          {/* Side by side, the first one taking the spare width; on a narrow
              phone (320px) they no longer fit, so each takes a full row. */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={close}
              className={`${BUTTON} grow-999 border px-3 whitespace-nowrap hover:bg-muted`}
            >
              Continuar comprando
            </button>
            <Link
              href="/sacola"
              onClick={dismiss}
              className={`${BUTTON} inline-flex grow items-center justify-center bg-primary px-6 whitespace-nowrap text-primary-foreground hover:bg-primary/85`}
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
