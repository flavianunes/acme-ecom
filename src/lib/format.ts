const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
});

const ratingFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 9.99 → "US$ 9,99" (API prices are in US dollars and are not converted). */
export function formatPrice(value: number) {
  return priceFormatter.format(value);
}

/** 4.56 → "4,6". */
export function formatRating(value: number) {
  return ratingFormatter.format(value);
}

/** 4.56 → "Avaliação 4,6 de 5". */
export function ratingLabel(value: number) {
  return `Avaliação ${formatRating(value)} de 5`;
}
