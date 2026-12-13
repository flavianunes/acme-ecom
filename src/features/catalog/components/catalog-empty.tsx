import Link from "next/link";

import { catalogHref, updateCatalogParams } from "../lib/search-params";
import type { CatalogQuery } from "../model/product";

const ACTION_CLASS =
  "inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors hover:bg-muted";

/**
 * No products for the current filters: say why and offer the way out that
 * fits. A search clears only the search term (keeping the category); a
 * category leads back to every category; an empty store has nowhere to go.
 */
export function CatalogEmpty({
  query,
  search,
}: {
  query: Pick<CatalogQuery, "q" | "category">;
  /** Current search string, so clearing the search keeps the other filters. */
  search: string;
}) {
  const action = query.q
    ? { label: "Limpar busca", href: catalogHref(updateCatalogParams(search, { q: "" })) }
    : query.category
      ? { label: "Ver todas as categorias", href: "/" }
      : null;

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-16 text-center">
      <h2 className="text-xl font-semibold">Nenhum produto encontrado</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {query.q
          ? "Os produtos estão cadastrados em inglês: tente termos como “dress”, “watch” ou “shoes”."
          : query.category
            ? "Não há produtos nesta categoria agora."
            : "Não há produtos na loja agora. Volte mais tarde."}
      </p>
      {action ? (
        <Link href={action.href} className={ACTION_CLASS}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
