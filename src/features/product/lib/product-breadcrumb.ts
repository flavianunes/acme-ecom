import { SEARCH_PARAM } from "@/features/catalog/lib/constants";

import { buildProductPath, type ProductUrlParts } from "./product-url";

export type BreadcrumbItem = {
  name: string;
  /** Site path (relative). */
  href: string;
};

/**
 * Início › Categoria › Produto. Shared by the visible breadcrumb and the
 * `BreadcrumbList` structured data, so both always say the same thing.
 */
export function getProductBreadcrumb(
  product: ProductUrlParts & { title: string; category: string },
  categoryName: string,
): BreadcrumbItem[] {
  const categoryParams = new URLSearchParams({
    [SEARCH_PARAM.category]: product.category,
  });
  return [
    { name: "Início", href: "/" },
    { name: categoryName, href: `/?${categoryParams}` },
    { name: product.title, href: buildProductPath(product) },
  ];
}
