import { formatPrice } from "@/lib/format";

import type { Product } from "../model/product";
import { META_DESCRIPTION_MAX_LENGTH } from "./constants";

/**
 * Cuts `text` to at most `max` characters at a word boundary, ending with
 * "…". Text that already fits is returned as is.
 */
export function truncateText(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;

  // Cutting at a space inside the first `max` characters always leaves room for "…".
  const room = clean.slice(0, max);
  const lastSpace = room.lastIndexOf(" ");
  const cut = lastSpace > 0 ? room.slice(0, lastSpace) : room.slice(0, max - 1);
  return `${cut.replace(/[\s,.;:!?–—-]+$/u, "")}…`;
}

/**
 * Title and description of the PDP. The title is just the product name (the
 * layout template adds "| Acme"); the description leads with name and price,
 * then the API description, within ~160 characters.
 */
export function buildProductMetadata(
  product: Pick<Product, "title" | "price" | "description">,
) {
  const lead = `${product.title} por ${formatPrice(product.price)} na Acme.`;
  const description = product.description ? `${lead} ${product.description}` : lead;

  return {
    title: product.title,
    description: truncateText(description, META_DESCRIPTION_MAX_LENGTH),
  };
}
