"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { formatDate, formatRating } from "@/lib/format";

import type { ProductReview } from "../model/product";
import { RatingStars } from "./rating-stars";

/** Reviews shown before "Mostrar todas". */
export const INITIAL_REVIEWS = 5;

/**
 * The first reviews, then a button that reveals the rest (a product can have
 * dozens). After revealing, focus moves to the first new review so keyboard
 * and screen reader users continue from where the list grew. Focus moves in
 * the click itself: an effect on `expanded` would run again every time
 * `<Activity>` shows the route again (back/forward), pulling focus and scroll.
 */
export function ReviewList({ reviews }: { reviews: ProductReview[] }) {
  const [expanded, setExpanded] = useState(false);
  const firstNewRef = useRef<HTMLLIElement>(null);
  const shown = expanded ? reviews : reviews.slice(0, INITIAL_REVIEWS);
  const hidden = reviews.length - shown.length;

  const expand = () => {
    flushSync(() => setExpanded(true));
    firstNewRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-6">
      <ul>
        {shown.map((review, index) => (
          <li
            key={`${review.reviewerName}-${index}`}
            ref={index === INITIAL_REVIEWS ? firstNewRef : undefined}
            tabIndex={index === INITIAL_REVIEWS ? -1 : undefined}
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
      {hidden > 0 ? (
        <button
          type="button"
          onClick={expand}
          className="h-11 w-fit rounded-full border px-6 text-sm font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-muted active:scale-[0.97] motion-reduce:active:scale-100"
        >
          Mostrar todas as {reviews.length} avaliações
        </button>
      ) : null}
    </div>
  );
}
