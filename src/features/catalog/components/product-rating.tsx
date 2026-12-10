import { formatRating, ratingLabel } from "@/lib/format";

/** "★ 3,6" on screen, "Avaliação 3,6 de 5" for screen readers. */
export function ProductRating({ rating }: { rating: number }) {
  return (
    <>
      <span aria-hidden="true">★ {formatRating(rating)}</span>
      <span className="sr-only">{ratingLabel(rating)}</span>
    </>
  );
}
