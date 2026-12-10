import Link from "next/link";

import { AddToBagButton } from "@/features/bag/components/add-to-bag-button";
import { buildProductPath } from "@/features/product/lib/product-url";
import { cn } from "@/lib/utils";

import type { ProductSummary } from "../model/product";
import { ProductImage } from "./product-image";
import { ProductPrice } from "./product-price";
import { ProductRating } from "./product-rating";

type ProductCardProps = {
  product: ProductSummary;
  /** The first product of the grid: twice the size, larger type. */
  lead?: boolean;
  /** Preload the image (the first products are the LCP candidates). */
  preload?: boolean;
};

const SIZES = {
  lead: "(min-width: 1280px) 620px, (min-width: 768px) 50vw, 100vw",
  regular: "(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw",
};

/**
 * The whole card is clickable through a "stretched" title link, so there is a
 * single link per product and nothing interactive is nested inside it. The
 * image is decorative (`alt=""`): the name is already the link text. The
 * quick-add button sits above the stretched link (`z-10`), outside of it.
 */
export function ProductCard({
  product,
  lead = false,
  preload = false,
}: ProductCardProps) {
  const soldOut = product.availability === "out-of-stock";

  return (
    <article className="group relative flex h-full flex-col gap-4">
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-3xl bg-muted",
          lead && "md:aspect-auto md:min-h-80 md:flex-1",
        )}
      >
        <ProductImage
          src={product.image}
          alt=""
          fill
          preload={preload}
          sizes={lead ? SIZES.lead : SIZES.regular}
          className={cn(
            "object-contain mix-blend-multiply transition-[scale] duration-200 ease-out motion-reduce:transition-none pointer-fine:group-hover:scale-[1.02]",
            lead ? "p-10" : "p-6",
            soldOut && "opacity-50",
          )}
        />
        {product.discountPercent > 0 && !soldOut ? (
          <span
            aria-hidden="true"
            className="absolute top-4 left-4 text-xs font-bold tracking-wide uppercase tabular-nums"
          >
            {product.discountPercent}% off
          </span>
        ) : null}
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          {/* Small cards clamp at two lines so rows stay aligned; the full name
              is still the link text (read by screen readers) and the tooltip. */}
          <h2
            title={lead ? undefined : product.title}
            className={cn(
              "font-semibold",
              lead ? "text-2xl tracking-tight" : "line-clamp-2 text-sm",
            )}
          >
            <Link
              href={buildProductPath(product)}
              className="after:absolute after:inset-0 after:rounded-3xl after:content-['']"
            >
              {product.title}
            </Link>
          </h2>
          <ProductPrice product={product} size={lead ? "lg" : "md"} />
          <p className="text-xs text-muted-foreground">
            <ProductRating rating={product.rating} />
            {soldOut ? <span> · Esgotado</span> : null}
          </p>
        </div>
        <AddToBagButton
          product={{
            productId: product.id,
            sku: product.sku,
            slug: product.slug,
            title: product.title,
            price: product.price,
            image: product.image,
            stock: product.stock,
          }}
        />
      </div>
    </article>
  );
}
