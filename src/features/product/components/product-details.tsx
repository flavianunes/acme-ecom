import { PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import type { ProductDetails as Details } from "../model/product";

/**
 * "Entrega", "Trocas e devoluções" and "Garantia" as native `<details>`
 * (keyboard and screen reader support for free). Missing items are skipped;
 * with none, nothing renders. The texts come from the API as they are.
 */
export function ProductDetails({
  details,
  className,
}: {
  details: Details;
  className?: string;
}) {
  const items = [
    { title: "Entrega", body: details.shipping },
    { title: "Trocas e devoluções", body: details.returns },
    { title: "Garantia", body: details.warranty },
  ].filter((item): item is { title: string; body: string } => item.body !== null);

  if (items.length === 0) return null;

  return (
    <div className={cn("border-t", className)}>
      {items.map((item) => (
        <details key={item.title} className="group border-b">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
            {item.title}
            <PlusIcon
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none"
            />
          </summary>
          <p className="pb-5 text-sm wrap-anywhere text-muted-foreground">{item.body}</p>
        </details>
      ))}
    </div>
  );
}
