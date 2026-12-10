import { getFashionCategories } from "@/features/catalog/api/catalog-api";
import { FASHION_CATEGORIES } from "@/features/catalog/lib/constants";
import type { Category } from "@/features/catalog/model/product";

/** "womens-jewellery" → "Womens Jewellery", the same naming DummyJSON uses. */
function humanizeSlug(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export const FALLBACK_CATEGORIES: Category[] = FASHION_CATEGORIES.map((slug) => ({
  slug,
  name: humanizeSlug(slug),
}));

/**
 * Categories for the header and footer. The shell renders on every page, so
 * an API failure must not take it down: fall back to the local allowlist.
 */
export async function getNavigationCategories(): Promise<Category[]> {
  try {
    const categories = await getFashionCategories();
    return categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  } catch {
    return FALLBACK_CATEGORIES;
  }
}
