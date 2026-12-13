"use client";

import { useCallback, useEffect, useState } from "react";

import type { BagProduct } from "../model/bag";
import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { useBagStore } from "../store/bag-store";

/** How long the "added" confirmation stays on the button. */
export const CONFIRMATION_MS = 1500;

/**
 * Shared "add to bag" behavior for the card's quick add and the PDP button:
 * adds one unit, then publishes the result for the popover under the bag
 * icon (added, or every unit in stock is already in the bag). `confirmed` is
 * true for a moment after a successful add, for the button's own feedback.
 */
export function useAddToBag(product: BagProduct) {
  const add = useBagStore((state) => state.add);
  const showFeedback = useBagFeedbackStore((state) => state.show);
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
      showFeedback(product, "added");
    } else if (result.reason === "stock-limit") {
      showFeedback(product, "stock-limit");
    }
  }, [add, product, showFeedback]);

  return { addToBag, confirmed, soldOut: product.stock <= 0 };
}
