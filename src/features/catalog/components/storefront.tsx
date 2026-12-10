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
    ? `Mostrando ${items.length} de ${productCountLabel(total)}`
    : productCountLabel(total);
}

export function StorefrontView({ query, page, categories, search }: StorefrontViewProps) {
  const heading = describeCatalog(query, categories);
  const isNovidades = !query.q && !query.category;
  const listKey = [query.category, query.sort, query.q].join("|");

  return (
    <CatalogTransitionProvider>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6 border-b pb-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
              {heading.eyebrow}
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight text-balance break-words md:text-6xl">
              {heading.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isNovidades
                ? "O que acabou de chegar, do mais recente para o mais antigo."
                : productCountLabel(page.total)}
            </p>
          </div>
          {page.total > 0 ? <SortSelect query={query} search={search} /> : null}
        </div>

        <CatalogResults>
          {page.total === 0 ? (
            <CatalogEmpty query={query} />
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
          <p className="text-sm text-muted-foreground" aria-live="polite">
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
