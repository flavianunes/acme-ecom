"use client";

import Link from "next/link";

import { ProductImage } from "@/features/catalog/components/product-image";
import { ProductPrice } from "@/features/catalog/components/product-price";
import { buildProductPath } from "@/features/product/lib/product-url";
import { cn } from "@/lib/utils";

import { formatCents } from "../lib/bag-copy";
import { type BagItem, getLineTotalCents } from "../model/bag";
import { QuantityStepper } from "./quantity-stepper";

/** Id of a line's name link: focus goes there after the line above it is removed. */
export function lineNameId(productId: number) {
  return `bag-line-${productId}`;
}

const STATUS_NOTE: Record<Exclude<BagItem["status"], "available">, string> = {
  "sold-out": "Esgotado · fora do subtotal",
  unavailable: "Indisponível · fora do subtotal",
};

function discountPercent({ price, originalPrice }: BagItem) {
  return originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
}

type BagLineItemProps = {
  item: BagItem;
  onQuantityChange: (quantity: number) => void;
  /** Receives the "Remover" button, where focus returns if the removal is cancelled. */
  onRemove: (trigger: HTMLButtonElement) => void;
};

/**
 * One row of the bag: photo tile on the left; name, prices and status beside
 * it, with "Remover" in the top-right corner from `md` (below the prices on a
 * phone, so a long name gets the whole column); the stepper and the line
 * total along the bottom, under the photo too on a phone. Sold-out and
 * unavailable lines stay visible, marked, with the quantity disabled and no
 * line total.
 */
export function BagLineItem({ item, onQuantityChange, onRemove }: BagLineItemProps) {
  const available = item.status === "available";
  const href = buildProductPath({ slug: item.slug, id: item.productId, sku: item.sku });

  return (
    <li
      data-bag-shift
      className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-x-6"
    >
      {/* The name below is the line's link; this one only widens the click target. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block size-24 overflow-hidden rounded-2xl bg-muted md:row-span-2 md:size-32 md:rounded-3xl"
      >
        <ProductImage
          src={item.image}
          alt=""
          fill
          sizes="128px"
          className={cn(
            "object-contain p-3 mix-blend-multiply",
            !available && "opacity-50",
          )}
        />
      </Link>

      <div className="grid min-w-0 content-start justify-items-start md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-semibold break-words">
            <Link
              id={lineNameId(item.productId)}
              href={href}
              className="rounded-sm hover:underline hover:underline-offset-4"
            >
              {item.title}
            </Link>
          </h2>
          <ProductPrice
            product={{
              price: item.price,
              originalPrice: item.originalPrice,
              discountPercent: discountPercent(item),
            }}
          />
          {item.status === "available" ? null : (
            <p className="text-sm font-semibold">{STATUS_NOTE[item.status]}</p>
          )}
        </div>
        <button
          type="button"
          onClick={(event) => onRemove(event.currentTarget)}
          aria-label={`Remover ${item.title}`}
          className="-ml-3 h-11 shrink-0 rounded-full px-3 text-sm text-muted-foreground underline underline-offset-4 transition-colors duration-150 ease-[ease] hover:text-foreground md:-mt-2.5 md:-mr-3 md:ml-0"
        >
          Remover
        </button>
      </div>

      <div className="col-span-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 md:col-span-1 md:col-start-2">
        <QuantityStepper
          title={item.title}
          quantity={item.quantity}
          stock={item.stock}
          disabled={!available}
          onChange={onQuantityChange}
        />
        {/* `ml-auto` keeps the total on the right if it wraps below the stepper. */}
        <p className="ml-auto pt-2.5 text-right font-semibold tabular-nums">
          {available ? (
            <>
              <span className="sr-only">Total do item: </span>
              {formatCents(getLineTotalCents(item))}
            </>
          ) : (
            <span
              aria-hidden="true"
              className="text-sm font-normal text-muted-foreground"
            >
              —
            </span>
          )}
        </p>
      </div>
    </li>
  );
}
