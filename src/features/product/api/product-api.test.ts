// @vitest-environment node
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { apiProductDetails } from "@/test/fixtures/products";
import { api } from "@/test/msw/handlers";
import { server } from "@/test/msw/server";

import { getProduct } from "./product-api";

// `'use cache'` is a no-op string outside Next.js; the cache APIs need a stub.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

describe("getProduct", () => {
  it("returns the mapped product", async () => {
    const product = await getProduct(83);

    expect(product).toMatchObject({ id: 83, title: "Blue & Black Check Shirt" });
    expect(product?.reviews).toHaveLength(3);
  });

  it("returns null when the API answers 404", async () => {
    await expect(getProduct(9999)).resolves.toBeNull();
  });

  it("returns null for a product outside the fashion allowlist", async () => {
    await expect(getProduct(1)).resolves.toBeNull();
  });

  it("returns null for an invalid id without calling the API", async () => {
    const onRequest = vi.fn();
    server.events.on("request:start", onRequest);

    await expect(getProduct(0)).resolves.toBeNull();
    await expect(getProduct(1.5)).resolves.toBeNull();
    expect(onRequest).not.toHaveBeenCalled();

    server.events.removeAllListeners();
  });

  it("throws a typed error on other HTTP failures", async () => {
    server.use(
      http.get(api("/products/:id"), () => new HttpResponse(null, { status: 500 })),
    );

    await expect(getProduct(83)).rejects.toMatchObject({ kind: "http", status: 500 });
  });

  it("throws a contract error when the payload breaks the schema", async () => {
    server.use(
      http.get(api("/products/:id"), () =>
        HttpResponse.json({ ...apiProductDetails[83], price: "29.99" }),
      ),
    );

    await expect(getProduct(83)).rejects.toMatchObject({ kind: "contract" });
  });

  it("throws a network error when the API takes too long", async () => {
    // Shortens the real 8 s timeout so the test does not wait for it.
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    vi.spyOn(AbortSignal, "timeout").mockImplementation(() => timeout(10));
    server.use(
      http.get(api("/products/:id"), async () => {
        await delay("infinite");
        return HttpResponse.json(apiProductDetails[83]);
      }),
    );

    await expect(getProduct(83)).rejects.toMatchObject({ kind: "network" });
  });
});
