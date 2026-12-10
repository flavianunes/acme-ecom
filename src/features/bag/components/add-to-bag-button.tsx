"use client";

import { CheckIcon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import type { BagProduct } from "../model/bag";
import { useBagStore } from "../store/bag-store";

const CONFIRMATION_MS = 1500;

/**
 * Quick add from the product card. Sits above the card's stretched link.
 * Feedback: the icon turns into a check for a moment and a toast (announced
 * through Sonner's polite live region) confirms or explains why nothing was
 * added. Disabled when the product is sold out.
 */
export function AddToBagButton({
  product,
  className,
}: {
  product: BagProduct;
  className?: string;
}) {
  const add = useBagStore((state) => state.add);
  const [confirmed, setConfirmed] = useState(false);
  const soldOut = product.stock <= 0;

  useEffect(() => {
    if (!confirmed) return;
    const timer = window.setTimeout(() => setConfirmed(false), CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [confirmed]);

  return (
    <button
      type="button"
      disabled={soldOut}
      aria-label={
        soldOut ? `${product.title} esgotado` : `Adicionar ${product.title} à sacola`
      }
      onClick={() => {
        const result = add(product);
        if (result.added > 0) {
          setConfirmed(true);
          toast.success("Adicionado à sacola", { description: product.title });
        } else if (result.reason === "stock-limit") {
          toast.info("Você já tem todas as unidades disponíveis na sacola", {
            description: product.title,
          });
        }
      }}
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
