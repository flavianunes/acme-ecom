import Link from "next/link";

import { SEARCH_PARAM } from "@/features/catalog/lib/constants";
import type { Category } from "@/features/catalog/model/product";

import { BackToTop } from "./back-to-top";
import { FooterWordmark } from "./footer-wordmark";
import { getNavigationCategories } from "./navigation-categories";

/** Signature footer: inverted, with every category and an oversized wordmark. */
export function SiteFooterView({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 overflow-hidden bg-primary text-primary-foreground [--ring:var(--primary-foreground)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <p className="max-w-sm text-2xl font-semibold tracking-tight text-balance">
            Moda para o dia a dia, escolhida com calma.
          </p>
          <BackToTop />
        </div>

        <nav aria-label="Todas as categorias">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {[{ slug: null, name: "Novidades" }, ...categories].map((category) => (
              <li key={category.slug ?? "novidades"}>
                <Link
                  href={
                    category.slug ? `/?${SEARCH_PARAM.category}=${category.slug}` : "/"
                  }
                  className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-xs text-primary-foreground/75">
          © Acme · Loja demonstrativa: produtos e preços fornecidos pela DummyJSON.
        </p>
      </div>

      <FooterWordmark />
    </footer>
  );
}

export async function SiteFooter() {
  const categories = await getNavigationCategories();
  return <SiteFooterView categories={categories} />;
}
