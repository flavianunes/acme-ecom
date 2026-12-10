import { z } from "zod";

/** One product line in the bag. DummyJSON has no variants: the sku is the variant. */
export const bagItemSchema = z.object({
  productId: z.number().int().positive(),
  sku: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  /** Unit selling price at the time it was added. */
  price: z.number().nonnegative(),
  image: z.string().min(1),
  quantity: z.number().int().positive(),
  /** Stock at the time it was added: the most units the bag accepts. */
  stock: z.number().int().nonnegative(),
});

export type BagItem = z.infer<typeof bagItemSchema>;

/** What a caller needs to add a product (everything but the quantity). */
export type BagProduct = Omit<BagItem, "quantity">;

/** The bag line fields of any product shape (card, PDP). */
export function toBagProduct(product: {
  id: number;
  sku: string;
  slug: string;
  title: string;
  price: number;
  image: string;
  stock: number;
}): BagProduct {
  return {
    productId: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    price: product.price,
    image: product.image,
    stock: product.stock,
  };
}

export type AddResult = {
  items: BagItem[];
  /** Units actually added (0 when nothing could be added). */
  added: number;
  /** Why fewer units than asked were added. */
  reason?: "out-of-stock" | "stock-limit";
};

/**
 * Adds `quantity` units of a product, merging with an existing line and never
 * going above the stock. Pure: returns a new array and leaves the input alone.
 */
export function addItem(
  items: readonly BagItem[],
  product: BagProduct,
  quantity = 1,
): AddResult {
  if (product.stock <= 0) return { items: [...items], added: 0, reason: "out-of-stock" };

  const existing = items.find((item) => item.productId === product.productId);
  const current = existing?.quantity ?? 0;
  const next = Math.min(current + Math.max(0, quantity), product.stock);
  const added = next - current;
  const reason = added < quantity ? ("stock-limit" as const) : undefined;

  if (added === 0) return { items: [...items], added, reason };

  const line: BagItem = { ...product, quantity: next };
  const updated = existing
    ? items.map((item) => (item.productId === product.productId ? line : item))
    : [...items, line];

  return { items: updated, added, reason };
}

/** Total units in the bag (what the header badge shows). */
export function countItems(items: readonly BagItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

/** Keeps only valid lines from untrusted data (e.g. a tampered localStorage). */
export function parseBagItems(value: unknown): BagItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = bagItemSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}
