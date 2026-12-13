import type { Metadata } from "next";

import { absoluteUrl, OPEN_GRAPH_DEFAULTS } from "@/lib/site";

import type { Category, CatalogQuery } from "../model/product";
import { describeCatalog } from "./catalog-heading";
import { SEARCH_PARAM } from "./constants";

/**
 * Metadata of the storefront for a query. The canonical URL keeps only what
 * changes the set of products: the category. Sort and "Ver mais" (`?pagina=`)
 * show the same products, so they point to the version without them. Search
 * results are endless variations of the same products: not indexed.
 */
export function buildCatalogMetadata(
  query: Pick<CatalogQuery, "category" | "q">,
  categories: Category[],
): Metadata {
  const heading = describeCatalog(query, categories);
  const title = `${heading.metaTitle} | Acme`;

  if (query.q) {
    return {
      // The layout's "%s | Acme" template only applies to child segments.
      title: { absolute: title },
      description: `Resultados da busca por “${query.q}” na Acme.`,
      robots: { index: false, follow: true },
    };
  }

  const url = absoluteUrl(
    query.category ? `/?${SEARCH_PARAM.category}=${query.category}` : "/",
  );
  const description = query.category
    ? `${heading.title} na Acme, com o preço e a avaliação de cada produto.`
    : "Novidades da Acme: roupas, calçados e acessórios que acabaram de chegar.";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { ...OPEN_GRAPH_DEFAULTS, url, title, description },
  };
}
