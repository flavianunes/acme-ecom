import { formatRating, ratingLabel } from "@/lib/format";

/** "★ 3,6" on screen, "Avaliação 3,6 de 5" for screen readers. */
export function ProductRating({ rating }: { rating: number }) {
  // 0 means "not rated yet" in DummyJSON; "★ 0,0" would read as the worst score.
  if (rating <= 0) return <span>Sem avaliações</span>;

  return (
    <>
      <span aria-hidden="true">★ {formatRating(rating)}</span>
      <span className="sr-only">{ratingLabel(rating)}</span>
    </>
  );
}
