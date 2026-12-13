import { z } from "zod";

/**
 * Where a line stands after the last reconciliation with the catalog:
 * `sold-out` (stock 0) and `unavailable` (no longer in the catalog) stay in
 * the bag, marked, but out of the subtotal until the customer removes them.
 */
export const LINE_STATUSES = ["available", "sold-out", "unavailable"] as const;

export type LineStatus = (typeof LINE_STATUSES)[number];

/** One product line in the bag. DummyJSON has no variants: the sku is the variant. */
export const bagItemSchema = z.object({
  productId: z.number().int().positive(),
  sku: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  /** Unit selling price, as of the last reconciliation. */
  price: z.number().nonnegative(),
  /** Price before discount (for "Você economiza"), or `null` when there is none. */
  originalPrice: z.number().nonnegative().nullable(),
  image: z.string().min(1),
  quantity: z.number().int().positive(),
  /** Stock as of the last reconciliation: the most units the bag accepts. */
  stock: z.number().int().nonnegative(),
  status: z.enum(LINE_STATUSES),
});

export type BagItem = z.infer<typeof bagItemSchema>;

/** What a caller needs to add a product (everything but the quantity and status). */
export type BagProduct = Omit<BagItem, "quantity" | "status">;

/** The bag line fields of any product shape (card, PDP). */
export function toBagProduct(product: {
  id: number;
  sku: string;
  slug: string;
  title: string;
  price: number;
  originalPrice: number | null;
  image: string;
  stock: number;
}): BagProduct {
  return {
    productId: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    price: product.price,
    originalPrice: product.originalPrice,
    image: product.image,
    stock: product.stock,
  };
}

/** Rounded discount for the struck original price (0 when there is none). */
export function getDiscountPercent({
  price,
  originalPrice,
}: Pick<BagItem, "price" | "originalPrice">) {
  return originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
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

  const line: BagItem = { ...product, quantity: next, status: "available" };
  const updated = existing
    ? items.map((item) => (item.productId === product.productId ? line : item))
    : [...items, line];

  return { items: updated, added, reason };
}

export function removeItem(items: readonly BagItem[], productId: number): BagItem[] {
  return items.filter((item) => item.productId !== productId);
}

export type UpdateQuantityResult = {
  items: BagItem[];
  /** The quantity the line ended with (0 when there is no such line). */
  quantity: number;
  /** Why the quantity differs from the one asked for. */
  reason?: "below-min" | "stock-limit" | "unavailable" | "not-found";
};

/**
 * Sets a line's quantity, clamped between 1 (removing is its own action) and
 * the stock. Sold-out and unavailable lines keep their quantity.
 */
export function updateQuantity(
  items: readonly BagItem[],
  productId: number,
  quantity: number,
): UpdateQuantityResult {
  const existing = items.find((item) => item.productId === productId);
  if (!existing) return { items: [...items], quantity: 0, reason: "not-found" };
  if (existing.status !== "available") {
    return { items: [...items], quantity: existing.quantity, reason: "unavailable" };
  }

  const asked = Number.isNaN(quantity) ? 0 : Math.trunc(quantity);
  const next = Math.max(1, Math.min(asked, existing.stock));
  const reason =
    asked < 1
      ? ("below-min" as const)
      : asked > next
        ? ("stock-limit" as const)
        : undefined;

  return {
    items: items.map((item) =>
      item.productId === productId ? { ...item, quantity: next } : item,
    ),
    quantity: next,
    reason,
  };
}

export function clearBag(): BagItem[] {
  return [];
}

/** Total units in the bag (what the header badge shows). */
export function countItems(items: readonly BagItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Money is summed in whole cents and only formatted for display, so a long
 * bag never drifts the way `0.1 + 0.2` does.
 */
export function toCents(value: number) {
  return Math.round(value * 100);
}

/** Lines that count towards the subtotal (not sold out, still in the catalog). */
function billable(items: readonly BagItem[]) {
  return items.filter((item) => item.status === "available");
}

/** Units that count towards the subtotal (the summary's item count). */
export function countSubtotalItems(items: readonly BagItem[]) {
  return countItems(billable(items));
}

/** Unit price times quantity, in whole cents. */
export function getLineTotalCents(item: Pick<BagItem, "price" | "quantity">) {
  return toCents(item.price) * item.quantity;
}

export function getSubtotalCents(items: readonly BagItem[]) {
  return billable(items).reduce((total, item) => total + getLineTotalCents(item), 0);
}

/** "Você economiza": what the discounts take off the original prices. */
export function getSavingsCents(items: readonly BagItem[]) {
  return billable(items).reduce((total, item) => {
    if (item.originalPrice === null) return total;
    const saving = toCents(item.originalPrice) - toCents(item.price);
    return total + Math.max(0, saving) * item.quantity;
  }, 0);
}

/** Current price and stock of every catalog product, by id (built on the server). */
export type CatalogSnapshot = Record<
  number,
  { price: number; originalPrice: number | null; stock: number }
>;

export type BagChange =
  | { type: "price"; productId: number; title: string; from: number; to: number }
  | { type: "quantity"; productId: number; title: string; from: number; to: number }
  | { type: "sold-out"; productId: number; title: string }
  | { type: "unavailable"; productId: number; title: string };

/**
 * Brings every line up to date with the current catalog and lists what the
 * customer should be told: a new price, a quantity cut to the stock, a
 * product that sold out or left the catalog. Original price and stock are
 * refreshed silently. Running it again on its own result reports nothing.
 */
export function reconcileBag(
  items: readonly BagItem[],
  catalog: CatalogSnapshot,
): { items: BagItem[]; changes: BagChange[] } {
  const changes: BagChange[] = [];
  const reconciled = items.map((item): BagItem => {
    const { productId, title } = item;
    const current = catalog[productId];

    if (!current) {
      if (item.status !== "unavailable") {
        changes.push({ type: "unavailable", productId, title });
      }
      return { ...item, status: "unavailable" };
    }

    const updated = {
      ...item,
      price: current.price,
      originalPrice: current.originalPrice,
      stock: current.stock,
    };

    if (current.stock <= 0) {
      if (item.status !== "sold-out")
        changes.push({ type: "sold-out", productId, title });
      return { ...updated, status: "sold-out" };
    }

    if (toCents(current.price) !== toCents(item.price)) {
      changes.push({
        type: "price",
        productId,
        title,
        from: item.price,
        to: current.price,
      });
    }

    const quantity = Math.min(item.quantity, current.stock);
    if (quantity < item.quantity) {
      changes.push({
        type: "quantity",
        productId,
        title,
        from: item.quantity,
        to: quantity,
      });
    }

    return { ...updated, quantity, status: "available" };
  });

  return { items: reconciled, changes };
}

/** Keeps only valid lines from untrusted data (e.g. a tampered localStorage). */
export function parseBagItems(value: unknown): BagItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = bagItemSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}
