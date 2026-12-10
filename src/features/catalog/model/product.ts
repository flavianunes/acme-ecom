import type { FashionCategory, SortOption } from "../lib/constants";

export type Availability = "in-stock" | "low-stock" | "out-of-stock";

/** Product as the storefront consumes it (never the raw API shape). */
export type ProductSummary = {
  id: number;
  slug: string;
  sku: string;
  title: string;
  brand: string | null;
  category: string;
  /** Selling price, the one that goes into the subtotal. */
  price: number;
  /** Original price (before discount), or `null` when the discount is under 1%. */
  originalPrice: number | null;
  /** Rounded discount, 0 when there is no original price. */
  discountPercent: number;
  rating: number;
  thumbnail: string;
  /** First full-size image (1000px), falling back to the 300px thumbnail. */
  image: string;
  /** ISO date the product was added (`meta.createdAt`), used by "Novidades". */
  createdAt: string;
  stock: number;
  availability: Availability;
  tags: string[];
};

export type Category = {
  slug: FashionCategory;
  name: string;
};

/** Storefront state, always derived from the URL. */
export type CatalogQuery = {
  category: FashionCategory | null;
  sort: SortOption;
  q: string;
  page: number;
};

export type CatalogPage = {
  /** Every product up to the current page (pages are cumulative). */
  items: ProductSummary[];
  total: number;
  /** Current page, clamped to `pageCount` when the URL asks for more. */
  page: number;
  pageCount: number;
  hasMore: boolean;
};
