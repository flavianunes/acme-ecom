import Link from "next/link";
import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import type { BreadcrumbItem as Crumb } from "../lib/product-breadcrumb";

/** Início › Categoria › Produto; the last item is the current page. */
export function ProductBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumb aria-label="Trilha de navegação">
      <BreadcrumbList>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <Fragment key={item.href}>
              <BreadcrumbItem className="min-w-0">
                {current ? (
                  <BreadcrumbPage className="line-clamp-1">{item.name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    {/* Taller hit area (44px) without moving the layout. */}
                    <Link href={item.href} className="-my-3 py-3">
                      {item.name}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {current ? null : <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
