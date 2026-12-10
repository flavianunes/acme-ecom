import { http, HttpResponse, type AnyHandler } from "msw";

import { DUMMYJSON_BASE_URL } from "@/lib/dummyjson";

import { apiCategories, apiProducts } from "../fixtures/products";

export const api = (path: string) => `${DUMMYJSON_BASE_URL}${path}`;

/** Default DummyJSON handlers shared by every test. */
export const handlers: AnyHandler[] = [
  http.get(api("/products"), () =>
    HttpResponse.json({
      products: apiProducts,
      total: apiProducts.length,
      skip: 0,
      limit: apiProducts.length,
    }),
  ),
  http.get(api("/products/categories"), () => HttpResponse.json(apiCategories)),
];
