import { formatDate, formatRating } from "@/lib/format";

import { reviewCountLabel } from "../lib/review-summary";
import type { ProductReview } from "../model/product";
import { RatingStars } from "./rating-stars";

export const REVIEWS_SECTION_ID = "avaliacoes";

/**
 * "Avaliações": the average and the count on the side, then each review with
 * name, rating (stars for the eye, text for screen readers), comment as the
 * API sends it, and date. Reviewer e-mails never reach this component.
 */
export function ProductReviews({
  rating,
  reviews,
}: {
  rating: number;
  reviews: ProductReview[];
}) {
  return (
    <section
      id={REVIEWS_SECTION_ID}
      aria-labelledby="avaliacoes-titulo"
      className="grid scroll-mt-32 gap-8 border-t pt-12 md:grid-cols-[1fr_2fr] md:gap-14"
    >
      <div className="flex flex-col gap-3">
        <h2
          id="avaliacoes-titulo"
          className="text-2xl font-extrabold tracking-tight md:text-3xl"
        >
          Avaliações
        </h2>
        {reviews.length > 0 && rating > 0 ? (
          <>
            <p className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold tracking-tight tabular-nums">
                {formatRating(rating)}
              </span>
              <span className="text-muted-foreground">de 5</span>
            </p>
            <RatingStars rating={rating} className="[&_svg]:size-5" />
            <p className="text-sm text-muted-foreground">
              {reviewCountLabel(reviews.length)}
            </p>
          </>
        ) : null}
      </div>

      {reviews.length === 0 ? (
        <p className="text-muted-foreground">Este produto ainda não tem avaliações.</p>
      ) : (
        <ul>
          {reviews.map((review, index) => (
            <li
              key={`${review.reviewerName}-${index}`}
              className="flex flex-col gap-2 border-b py-6 first:pt-0 last:border-b-0"
            >
              <p>
                <RatingStars rating={review.rating} />
                <span className="sr-only">Nota {formatRating(review.rating)} de 5</span>
              </p>
              {review.comment ? <p className="wrap-anywhere">{review.comment}</p> : null}
              <p className="text-sm text-muted-foreground">
                <span className="wrap-anywhere">{review.reviewerName}</span> ·{" "}
                <time dateTime={review.date}>{formatDate(review.date)}</time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
