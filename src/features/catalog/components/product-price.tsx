import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { ProductSummary } from "../model/product";

type ProductPriceProps = {
  product: Pick<ProductSummary, "price" | "originalPrice" | "discountPercent">;
  size?: "md" | "lg";
  className?: string;
};

/** Sale price, the struck original price and the discount, read in that order. */
export function ProductPrice({ product, size = "md", className }: ProductPriceProps) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={cn("font-semibold tabular-nums", size === "lg" && "text-xl")}>
        {formatPrice(product.price)}
      </span>
      {product.originalPrice !== null ? (
        <span className="text-sm text-muted-foreground tabular-nums">
          <span className="sr-only">Preço original: </span>
          <s>{formatPrice(product.originalPrice)}</s>
          <span className="sr-only">, {product.discountPercent}% de desconto</span>
        </span>
      ) : null}
    </p>
  );
}
