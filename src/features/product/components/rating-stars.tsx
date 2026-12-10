import { StarIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Five stars filled to the rounded rating. Decorative: the caller always
 * says the rating in text (on screen or `sr-only`).
 */
export function RatingStars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  const filled = Math.round(rating);

  return (
    <span aria-hidden="true" className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn(
            "size-3.5",
            star <= filled
              ? "fill-foreground stroke-foreground"
              : "fill-transparent stroke-muted-foreground/50",
          )}
        />
      ))}
    </span>
  );
}
