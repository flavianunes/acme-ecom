"use client";

import { CheckIcon, PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { useAddToBag } from "../hooks/use-add-to-bag";
import type { BagProduct } from "../model/bag";

const ICON =
  "col-start-1 row-start-1 size-5 transition-[opacity,scale,filter] duration-150 ease-out motion-reduce:scale-100";

/**
 * The PDP's main "Adicionar à sacola" button: one unit per click, the plus
 * turns into a check for a moment and the popover under the bag icon
 * confirms. Sold out, it is
 * disabled and says "Esgotado".
 */
export function AddToBagCta({
  product,
  className,
}: {
  product: BagProduct;
  className?: string;
}) {
  const { addToBag, confirmed, soldOut } = useAddToBag(product);

  return (
    <button
      type="button"
      data-bag-trigger
      disabled={soldOut}
      onClick={addToBag}
      className={cn(
        "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-[background-color,scale] duration-150 ease-out hover:bg-primary/85 active:scale-[0.97] disabled:opacity-40 motion-reduce:active:scale-100",
        className,
      )}
    >
      {soldOut ? null : (
        <span aria-hidden="true" className="grid size-5 place-items-center">
          <PlusIcon
            className={cn(
              ICON,
              confirmed ? "scale-50 opacity-0 blur-[2px]" : "scale-100 opacity-100",
            )}
          />
          <CheckIcon
            className={cn(
              ICON,
              confirmed ? "scale-100 opacity-100" : "scale-50 opacity-0 blur-[2px]",
            )}
          />
        </span>
      )}
      {soldOut ? "Esgotado" : "Adicionar à sacola"}
    </button>
  );
}
