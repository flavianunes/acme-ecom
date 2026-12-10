import { Suspense } from "react";

import { BagLink } from "./bag-link";
import { Logo } from "./logo";
import { SearchForm, SearchFormFields } from "./search-form";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 md:grid-cols-[auto_1fr_auto]">
        <Logo />
        <div className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-auto md:w-full md:max-w-md">
          {/* useSearchParams precisa de Suspense para o shell continuar estático. */}
          <Suspense fallback={<SearchFormFields />}>
            <SearchForm />
          </Suspense>
        </div>
        <nav
          aria-label="Atalhos da loja"
          className="col-start-2 row-start-1 md:col-start-3"
        >
          <BagLink />
        </nav>
      </div>
    </header>
  );
}
