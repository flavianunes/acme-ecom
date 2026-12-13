import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { Category, CatalogPage, CatalogQuery } from "../model/product";
import { describeCatalog, productCountLabel } from "../lib/catalog-heading";
import { visibleCount } from "../lib/query-catalog";
import { catalogHref, updateCatalogParams } from "../lib/search-params";
import { CatalogEmpty } from "./catalog-empty";
import { CatalogResults, CatalogTransitionProvider } from "./catalog-transition";
import { LoadMore } from "./load-more";
import { ProductGrid } from "./product-grid";
import { SortSelect } from "./sort-select";

type StorefrontViewProps = {
  query: CatalogQuery;
  page: CatalogPage;
  categories: Category[];
  /** Current search string (keeps parameters the storefront does not know). */
  search: string;
};

function resultsLabel({ items, total }: CatalogPage) {
  if (total === 0) return "Nenhum produto encontrado";
  return items.length < total
    ? `Mostrando ${formatCount(items.length)} de ${productCountLabel(total)}`
    : productCountLabel(total);
}

export function StorefrontView({ query, page, categories, search }: StorefrontViewProps) {
  const heading = describeCatalog(query, categories);
  const isNewArrivals = !query.q && !query.category;
  const listKey = [query.category, query.sort, query.q].join("|");
  // A long search term (up to 100 characters, often a pasted URL) would fill
  // the screen at display size; it steps down instead.
  const longTitle = heading.title.length > 24;

  return (
    <CatalogTransitionProvider>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6 border-b pb-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
              {heading.eyebrow}
            </p>
            <h1
              className={cn(
                "font-extrabold tracking-tight text-balance wrap-anywhere",
                longTitle ? "text-2xl md:text-4xl" : "text-4xl md:text-6xl",
              )}
            >
              {heading.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isNewArrivals
                ? "O que acabou de chegar, do mais recente para o mais antigo."
                : productCountLabel(page.total)}
            </p>
          </div>
          {page.total > 0 ? <SortSelect query={query} search={search} /> : null}
        </div>

        <CatalogResults>
          {page.total === 0 ? (
            <CatalogEmpty query={query} search={search} />
          ) : (
            <ProductGrid
              products={page.items}
              firstNewIndex={visibleCount(page.page - 1)}
              page={page.page}
              listKey={listKey}
            />
          )}
        </CatalogResults>

        <div className="flex flex-col items-center gap-4">
          {/* With no products the empty state already shows the message: here
              it is only announced, so it is not on screen twice. */}
          <p
            className={cn("text-sm text-muted-foreground", page.total === 0 && "sr-only")}
            aria-live="polite"
          >
            {resultsLabel(page)}
          </p>
          {page.hasMore ? (
            <LoadMore
              href={catalogHref(updateCatalogParams(search, { page: page.page + 1 }))}
              nextIndex={page.items.length}
            />
          ) : null}
        </div>
      </div>
    </CatalogTransitionProvider>
  );
}
