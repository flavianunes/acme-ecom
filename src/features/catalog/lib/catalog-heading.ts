import type { Category, CatalogQuery } from "../model/product";

export type CatalogHeading = {
  /** Small label above the title. */
  eyebrow: string;
  /** Page `h1`. */
  title: string;
  /** Document title (without the "| Acme" suffix from the layout). */
  metaTitle: string;
};

/** What the storefront is showing: Novidades, a category or a search. */
export function describeCatalog(
  query: Pick<CatalogQuery, "category" | "q">,
  categories: Category[],
): CatalogHeading {
  if (query.q) {
    return { eyebrow: "Busca", title: `“${query.q}”`, metaTitle: `Busca: ${query.q}` };
  }
  if (query.category) {
    const name =
      categories.find((category) => category.slug === query.category)?.name ??
      query.category;
    return { eyebrow: "Categoria", title: name, metaTitle: name };
  }
  return { eyebrow: "Coleção Acme", title: "Novidades", metaTitle: "Novidades" };
}

const countFormatter = new Intl.NumberFormat("pt-BR");

/** Formats a count for Brazilian Portuguese: 1284 → "1.284". */
export function formatCount(value: number) {
  return countFormatter.format(value);
}

/** "1 produto" / "1.284 produtos". */
export function productCountLabel(total: number) {
  return `${formatCount(total)} ${total === 1 ? "produto" : "produtos"}`;
}
