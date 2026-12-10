import { z } from "zod";

/** Raw shape of a product in the DummyJSON listing (with `select`). */
export const apiProductSummarySchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1),
  price: z.number().nonnegative(),
  discountPercentage: z.number().min(0).max(100),
  rating: z.number().min(0).max(5),
  thumbnail: z.url(),
  category: z.string().min(1),
  brand: z.string().min(1).optional(),
  sku: z.string().min(1),
  stock: z.number().int().min(0),
  availabilityStatus: z.string(),
  tags: z.array(z.string()).default([]),
  images: z.array(z.url()).default([]),
  meta: z.object({ createdAt: z.iso.datetime() }),
});

export type ApiProductSummary = z.infer<typeof apiProductSummarySchema>;

export const apiProductListSchema = z.object({
  products: z.array(apiProductSummarySchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
});

export const apiCategorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  url: z.string(),
});

export const apiCategoryListSchema = z.array(apiCategorySchema);
