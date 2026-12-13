const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
});

const countFormatter = new Intl.NumberFormat("pt-BR");

/** 1043 → "1.043" (counts and quantities shown to the customer). */
export function formatCount(value: number) {
  return countFormatter.format(value);
}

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

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  // API dates are UTC; a fixed zone keeps server and client output identical.
  timeZone: "UTC",
});

/** "2025-04-30T09:41:02.053Z" → "30 de abril de 2025". */
export function formatDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}
