import { formatCount, formatPrice } from "@/lib/format";

import type { BagChange } from "../model/bag";

/** 1 → "1 item", 3 → "3 itens", 1043 → "1.043 itens". */
export function itemsLabel(count: number) {
  return `${formatCount(count)} ${count === 1 ? "item" : "itens"}`;
}

/** Money is summed in whole cents and only turned into dollars for display. */
export function formatCents(cents: number) {
  return formatPrice(cents / 100);
}

/** What the customer is told about one reconciliation change. */
export function describeChange(change: BagChange) {
  switch (change.type) {
    case "price":
      return `O preço de ${change.title} mudou de ${formatPrice(change.from)} para ${formatPrice(change.to)}.`;
    case "quantity": {
      const left =
        change.to === 1
          ? "Resta só 1 unidade"
          : `Restam só ${formatCount(change.to)} unidades`;
      return `${left} de ${change.title}: a quantidade passou de ${formatCount(change.from)} para ${formatCount(change.to)}.`;
    }
    case "sold-out":
      return `${change.title} esgotou e saiu do subtotal.`;
    case "unavailable":
      return `${change.title} não está mais disponível e saiu do subtotal.`;
  }
}
