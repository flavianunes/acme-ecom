import { toProductSummary } from "@/features/catalog/model/mappers";

import type { Product, ProductReview } from "./product";
import type { ApiProduct, ApiReview } from "./schemas";

function optionalText(value: string | undefined) {
  const text = value?.trim();
  return text ? text : null;
}

export function toProductReview(review: ApiReview): ProductReview {
  return {
    reviewerName: review.reviewerName.trim(),
    rating: review.rating,
    comment: review.comment.trim(),
    date: review.date,
  };
}

export function toProduct(product: ApiProduct): Product {
  return {
    ...toProductSummary(product),
    description: product.description.trim(),
    images: product.images.length > 0 ? product.images : [product.thumbnail],
    reviews: product.reviews.map(toProductReview),
    details: {
      shipping: optionalText(product.shippingInformation),
      returns: optionalText(product.returnPolicy),
      warranty: optionalText(product.warrantyInformation),
    },
  };
}
