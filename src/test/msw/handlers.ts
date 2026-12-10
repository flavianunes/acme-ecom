import { http, HttpResponse, type AnyHandler } from "msw";

import { DUMMYJSON_BASE_URL } from "@/lib/dummyjson";

import { apiCategories, apiProductDetails, apiProducts } from "../fixtures/products";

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
  // After "/products/categories", which this pattern would also match.
  http.get(api("/products/:id"), ({ params }) => {
    const product = apiProductDetails[Number(params.id)];
    return product
      ? HttpResponse.json(product)
      : HttpResponse.json(
          { message: `Product with id '${String(params.id)}' not found` },
          { status: 404 },
        );
  }),
];
