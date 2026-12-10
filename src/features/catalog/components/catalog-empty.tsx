import Link from "next/link";

import type { CatalogQuery } from "../model/product";

/** No products for the current filters: say why and offer a way out. */
export function CatalogEmpty({ query }: { query: Pick<CatalogQuery, "q" | "category"> }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-16 text-center">
      <h2 className="text-xl font-semibold">Nenhum produto encontrado</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {query.q
          ? "Os produtos estão cadastrados em inglês: tente termos como “dress”, “watch” ou “shoes”."
          : "Não há produtos nesta categoria agora."}
      </p>
      <Link
        href="/"
        className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition-colors hover:bg-muted"
      >
        Limpar filtros
      </Link>
    </div>
  );
}
