import { AddToBagCta } from "@/features/bag/components/add-to-bag-cta";
import { toBagProduct } from "@/features/bag/model/bag";
import { ProductPrice } from "@/features/catalog/components/product-price";
import type { ProductSummary } from "@/features/catalog/model/product";
import { formatRating, ratingLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { BreadcrumbItem } from "../lib/product-breadcrumb";
import { reviewCountLabel } from "../lib/review-summary";
import type { Product } from "../model/product";
import { ProductBreadcrumb } from "./product-breadcrumb";
import { ProductDetails } from "./product-details";
import { ProductGallery } from "./product-gallery";
import { ProductReviews, REVIEWS_SECTION_ID } from "./product-reviews";
import { RatingStars } from "./rating-stars";
import { RelatedProducts } from "./related-products";

type ProductViewProps = {
  product: Product;
  breadcrumb: BreadcrumbItem[];
  related: ProductSummary[];
};

/** Long names (they come from the API) step down from display size. */
const LONG_TITLE = 40;

function RatingSummary({ product }: { product: Product }) {
  if (product.rating <= 0) {
    return <p className="text-sm text-muted-foreground">Sem avaliações</p>;
  }

  const summary = (
    <>
      <RatingStars rating={product.rating} />
      <span aria-hidden="true" className="font-medium text-foreground tabular-nums">
        {formatRating(product.rating)}
      </span>
      <span className="sr-only">{ratingLabel(product.rating)}</span>
    </>
  );

  if (product.reviews.length === 0) {
    return <p className="flex items-center gap-2 text-sm">{summary}</p>;
  }

  return (
    <a
      href={`#${REVIEWS_SECTION_ID}`}
      className="-my-3 flex w-fit items-center gap-2 py-3 text-sm text-muted-foreground hover:text-foreground"
    >
      {summary}
      <span className="sr-only">, </span>
      <span className="underline underline-offset-4">
        {reviewCountLabel(product.reviews.length)}
      </span>
    </a>
  );
}

function AvailabilityNote({ product }: { product: Product }) {
  // Sold out is said by the disabled button ("Esgotado").
  if (product.availability === "out-of-stock") return null;
  const low = product.availability === "low-stock";

  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", low ? "bg-amber-500" : "bg-emerald-600")}
      />
      {low ? "Últimas unidades" : "Em estoque"}
    </p>
  );
}

/**
 * The PDP ("Clássica" layout): gallery and buy column side by side from
 * `md`, stacked on mobile; reviews and related products below. Reading order
 * is name → price → rating → add to bag → description → details.
 */
export function ProductView({ product, breadcrumb, related }: ProductViewProps) {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      <div className="flex flex-col gap-6">
        <ProductBreadcrumb items={breadcrumb} />

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <ProductGallery title={product.title} images={product.images} />

          <div className="flex min-w-0 flex-col gap-6 md:py-4">
            <div className="flex flex-col gap-3">
              {product.brand ? (
                <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
                  {product.brand}
                </p>
              ) : null}
              <h1
                className={cn(
                  "font-extrabold tracking-tight text-balance wrap-anywhere",
                  product.title.length > LONG_TITLE
                    ? "text-2xl md:text-4xl"
                    : "text-3xl md:text-5xl",
                )}
              >
                {product.title}
              </h1>
            </div>

            <div className="flex flex-col gap-2">
              <ProductPrice product={product} size="lg" className="text-lg" />
              <RatingSummary product={product} />
            </div>

            <div className="flex flex-col gap-3">
              <AddToBagCta product={toBagProduct(product)} className="w-full" />
              <AvailabilityNote product={product} />
            </div>

            {product.description ? (
              <p className="leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            ) : null}

            <ProductDetails details={product.details} />
          </div>
        </div>
      </div>

      <ProductReviews rating={product.rating} reviews={product.reviews} />

      <RelatedProducts products={related} />
    </div>
  );
}
