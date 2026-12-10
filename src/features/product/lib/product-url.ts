/**
 * Canonical PDP URL: `/produto/[slug]-[id]-[sku]`, for example
 * `/produto/blue-black-check-shirt-83-men-fas-blu-083`.
 *
 * DummyJSON has no variants: each product has a single `sku`, treated as the
 * "variant". Lookup is by `id`; slug and sku keep the URL readable and let the
 * PDP detect outdated addresses (and redirect).
 */
export const PRODUCT_BASE_PATH = "/produto";

const PRODUCT_SEGMENT_PATTERN = /^(.+)-(\d+)-([a-z]{3}-[a-z]{3}-[a-z]{3}-\d{3})$/;

export type ProductUrlParts = {
  slug: string;
  id: number;
  sku: string;
};

export function buildProductSegment({ slug, id, sku }: ProductUrlParts) {
  return `${slug}-${id}-${sku.toLowerCase()}`;
}

export function buildProductPath(parts: ProductUrlParts) {
  return `${PRODUCT_BASE_PATH}/${buildProductSegment(parts)}`;
}

/** Parses the dynamic route segment; `null` when it is not in the expected format. */
export function parseProductSegment(segment: string): ProductUrlParts | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    return null;
  }

  const match = PRODUCT_SEGMENT_PATTERN.exec(decoded.toLowerCase());
  if (!match) return null;

  const [, slug, rawId, sku] = match;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) return null;

  return { slug, id, sku };
}
