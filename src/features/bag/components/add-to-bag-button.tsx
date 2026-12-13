"use client";

import { CheckIcon, PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { useAddToBag } from "../hooks/use-add-to-bag";
import type { BagProduct } from "../model/bag";

/**
 * Quick add from the product card. Sits above the card's stretched link.
 * Feedback: the icon turns into a check for a moment, and `useAddToBag`
 * opens the popover under the bag icon. Disabled when the product is sold out.
 */
export function AddToBagButton({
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
      aria-label={
        soldOut ? `${product.title} esgotado` : `Adicionar ${product.title} à sacola`
      }
      onClick={addToBag}
      className={cn(
        "relative z-10 grid size-11 shrink-0 place-items-center rounded-full border bg-background transition-[background-color,scale] duration-150 ease-out hover:bg-muted active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100",
        className,
      )}
    >
      <PlusIcon
        aria-hidden="true"
        className={cn(
          "col-start-1 row-start-1 size-5 transition-[opacity,scale,filter] duration-150 ease-out motion-reduce:scale-100",
          confirmed ? "scale-50 opacity-0 blur-[2px]" : "scale-100 opacity-100",
        )}
      />
      <CheckIcon
        aria-hidden="true"
        className={cn(
          "col-start-1 row-start-1 size-5 transition-[opacity,scale,filter] duration-150 ease-out motion-reduce:scale-100",
          confirmed ? "scale-100 opacity-100" : "scale-50 opacity-0 blur-[2px]",
        )}
      />
    </button>
  );
}
