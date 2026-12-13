import { beforeEach, describe, expect, it } from "vitest";

import type { BagProduct } from "../model/bag";
import { useBagFeedbackStore } from "./bag-feedback-store";

const dress: BagProduct = {
  productId: 180,
  sku: "WOM-BRD-DRE-180",
  slug: "dress-pea",
  title: "Dress Pea",
  price: 49.99,
  originalPrice: 60.73,
  image: "https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp",
  stock: 2,
};

describe("useBagFeedbackStore", () => {
  beforeEach(() => {
    useBagFeedbackStore.setState({ feedback: null });
  });

  it("publishes what was just added, with a new id every time", () => {
    const { show } = useBagFeedbackStore.getState();

    show(dress, "added");
    const first = useBagFeedbackStore.getState().feedback;
    show(dress, "stock-limit");
    const second = useBagFeedbackStore.getState().feedback;

    expect(first).toMatchObject({ product: dress, result: "added" });
    expect(second).toMatchObject({ product: dress, result: "stock-limit" });
    expect(second?.id).not.toBe(first?.id);
  });

  it("clears the feedback when dismissed", () => {
    useBagFeedbackStore.getState().show(dress, "added");

    useBagFeedbackStore.getState().dismiss();

    expect(useBagFeedbackStore.getState().feedback).toBeNull();
  });

  it("is never written to localStorage", () => {
    useBagFeedbackStore.getState().show(dress, "added");

    expect(window.localStorage.length).toBe(0);
  });
});
