"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import type { BagProduct } from "../model/bag";
import { useBagStore } from "../store/bag-store";

/** How long the "added" confirmation stays on the button. */
export const CONFIRMATION_MS = 1500;

/**
 * Shared "add to bag" behavior for the card's quick add and the PDP button:
 * adds one unit, then confirms with a toast (announced through Sonner's polite
 * live region) or explains why nothing was added. `confirmed` is true for a
 * moment after a successful add, for the button's own feedback.
 */
export function useAddToBag(product: BagProduct) {
  const add = useBagStore((state) => state.add);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!confirmed) return;
    const timer = window.setTimeout(() => setConfirmed(false), CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [confirmed]);

  const addToBag = useCallback(() => {
    const result = add(product);
    if (result.added > 0) {
      setConfirmed(true);
      toast.success("Adicionado à sacola", { description: product.title });
    } else if (result.reason === "stock-limit") {
      toast.info("Você já tem todas as unidades disponíveis na sacola", {
        description: product.title,
      });
    }
  }, [add, product]);

  return { addToBag, confirmed, soldOut: product.stock <= 0 };
}
