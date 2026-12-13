import { create } from "zustand";

import type { BagProduct } from "../model/bag";

export type AddFeedbackResult = "added" | "stock-limit";

export type AddFeedback = {
  product: BagProduct;
  result: AddFeedbackResult;
  /** New on every add, even of the same product: restarts the auto-close. */
  id: number;
};

type BagFeedbackState = {
  feedback: AddFeedback | null;
  show: (product: BagProduct, result: AddFeedbackResult) => void;
  dismiss: () => void;
};

let nextId = 0;

/**
 * What was just added to the bag, for the popover under the bag icon. Lives
 * only in memory: it is a moment of feedback, not state worth restoring.
 */
export const useBagFeedbackStore = create<BagFeedbackState>()((set) => ({
  feedback: null,
  show: (product, result) => {
    nextId += 1;
    set({ feedback: { product, result, id: nextId } });
  },
  dismiss: () => set({ feedback: null }),
}));
