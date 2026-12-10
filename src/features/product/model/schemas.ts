import { z } from "zod";

import { apiProductSummarySchema } from "@/features/catalog/model/schemas";

/**
 * Raw review from DummyJSON. `reviewerEmail` is left out on purpose: Zod drops
 * unknown keys, so reviewer e-mails never get past the API boundary.
 */
export const apiReviewSchema = z.object({
  rating: z.number().min(0).max(5),
  comment: z.string().default(""),
  date: z.iso.datetime(),
  reviewerName: z.string().min(1),
});

export type ApiReview = z.infer<typeof apiReviewSchema>;

/** Raw shape of `GET /products/{id}`: the listing fields plus the PDP content. */
export const apiProductSchema = apiProductSummarySchema.extend({
  description: z.string().default(""),
  reviews: z.array(apiReviewSchema).default([]),
  shippingInformation: z.string().optional(),
  returnPolicy: z.string().optional(),
  warrantyInformation: z.string().optional(),
});

export type ApiProduct = z.infer<typeof apiProductSchema>;
