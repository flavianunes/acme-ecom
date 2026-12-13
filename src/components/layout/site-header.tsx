import { Suspense } from "react";

import type { Category } from "@/features/catalog/model/product";

import { BagLinkWithCount } from "./bag-link-with-count";
import { CategoryNav, CategoryNavLinks } from "./category-nav";
import { Logo } from "./logo";
import { getNavigationCategories } from "./navigation-categories";
import { SearchDisclosure, SearchDisclosureFromUrl } from "./search-disclosure";

/** Header: search toggle on the left, centered wordmark, bag on the right, and the categories row below. */
export function SiteHeaderView({ categories }: { categories: Category[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-4 pt-3 pb-1">
        <div>
          {/* useSearchParams needs a Suspense boundary to keep the shell static. */}
          <Suspense fallback={<SearchDisclosure />}>
            <SearchDisclosureFromUrl />
          </Suspense>
        </div>
        <Logo />
        <nav aria-label="Atalhos da loja" className="justify-self-end">
          <BagLinkWithCount />
        </nav>
      </div>
      <Suspense fallback={<CategoryNavLinks categories={categories} />}>
        <CategoryNav categories={categories} />
      </Suspense>
    </header>
  );
}

export async function SiteHeader() {
  const categories = await getNavigationCategories();
  return <SiteHeaderView categories={categories} />;
}
