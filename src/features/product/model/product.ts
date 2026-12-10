import type { ProductSummary } from "@/features/catalog/model/product";

/** A customer review as the PDP shows it (never with the reviewer's e-mail). */
export type ProductReview = {
  reviewerName: string;
  /** 0–5, as the API sends it. */
  rating: number;
  /** May be empty: the API does not require a comment. */
  comment: string;
  /** ISO date. */
  date: string;
};

/** The "Entrega", "Trocas e devoluções" and "Garantia" texts; `null` when missing. */
export type ProductDetails = {
  shipping: string | null;
  returns: string | null;
  warranty: string | null;
};

/** Product as the PDP consumes it. */
export type Product = ProductSummary & {
  description: string;
  /** Full-size photos; never empty (falls back to the thumbnail). */
  images: string[];
  reviews: ProductReview[];
  details: ProductDetails;
};
