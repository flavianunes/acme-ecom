"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useId } from "react";

import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEP_BUTTON =
  "grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,scale] duration-150 [transition-timing-function:ease,var(--ease-out)] hover:bg-muted active:scale-[0.94] disabled:opacity-35 aria-disabled:opacity-35 aria-disabled:[cursor:default] aria-disabled:hover:bg-transparent aria-disabled:active:scale-100 motion-reduce:active:scale-100";

type QuantityStepperProps = {
  /** Product name, for the accessible names ("Aumentar quantidade de …"). */
  title: string;
  quantity: number;
  /** The most units that can be bought. */
  stock: number;
  /** Sold out or out of the catalog: nothing to change, shown as 0. */
  disabled?: boolean;
  onChange: (quantity: number) => void;
};

/**
 * − / + with the quantity between them, between 1 and the stock. The limits
 * use `aria-disabled` (not `disabled`) so the button just pressed keeps the
 * focus when it reaches one; removing is its own action. At the top limit,
 * "Máximo disponível" describes the + button, so it is read with it. The new
 * quantity is announced by the page, which owns the live region.
 */
export function QuantityStepper({
  title,
  quantity,
  stock,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  const atMin = quantity <= 1;
  const atMax = quantity >= stock;
  const showMax = !disabled && atMax;
  const maxId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="group"
        aria-label={`Quantidade de ${title}`}
        className={cn(
          "inline-flex w-fit items-center rounded-full border",
          disabled && "opacity-50",
        )}
      >
        <button
          type="button"
          aria-label={`Diminuir quantidade de ${title}`}
          disabled={disabled}
          aria-disabled={disabled ? undefined : atMin}
          onClick={() => {
            if (!atMin) onChange(quantity - 1);
          }}
          className={STEP_BUTTON}
        >
          <MinusIcon aria-hidden="true" className="size-4" />
        </button>
        <span className="min-w-8 text-center font-semibold tabular-nums">
          {disabled ? 0 : formatCount(quantity)}
        </span>
        <button
          type="button"
          aria-label={`Aumentar quantidade de ${title}`}
          disabled={disabled}
          aria-disabled={disabled ? undefined : atMax}
          aria-describedby={showMax ? maxId : undefined}
          onClick={() => {
            if (!atMax) onChange(quantity + 1);
          }}
          className={STEP_BUTTON}
        >
          <PlusIcon aria-hidden="true" className="size-4" />
        </button>
      </div>
      {showMax ? (
        <p id={maxId} className="text-xs text-muted-foreground">
          Máximo disponível: {formatCount(stock)}
        </p>
      ) : null}
    </div>
  );
}
