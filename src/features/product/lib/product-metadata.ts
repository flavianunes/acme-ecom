import type { Metadata } from "next";

import { formatPrice } from "@/lib/format";
import { OPEN_GRAPH_DEFAULTS } from "@/lib/site";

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
 * Metadata of the PDP. The title is just the product name (the layout
 * template adds "| Acme"); the description leads with name and price, then
 * the API description, within ~160 characters. Link previews (Open Graph and
 * X) show the first photo, and the price goes in the Open Graph product tags.
 */
export function buildProductMetadata(
  product: Pick<Product, "title" | "price" | "description" | "images">,
  url: string,
): Metadata {
  const lead = `${product.title} por ${formatPrice(product.price)} na Acme.`;
  const description = truncateText(
    product.description ? `${lead} ${product.description}` : lead,
    META_DESCRIPTION_MAX_LENGTH,
  );
  const [photo] = product.images;

  return {
    title: product.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...OPEN_GRAPH_DEFAULTS,
      url,
      title: product.title,
      description,
      images: [{ url: photo, alt: product.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: [{ url: photo, alt: product.title }],
    },
    other: {
      "product:price:amount": product.price.toFixed(2),
      "product:price:currency": "USD",
    },
  };
}
