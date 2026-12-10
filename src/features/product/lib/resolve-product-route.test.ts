import { describe, expect, it } from "vitest";

import { resolveProductRoute } from "./resolve-product-route";

const product = { id: 83, slug: "blue-black-check-shirt", sku: "MEN-FAS-BLU-083" };
const canonical = "/produto/blue-black-check-shirt-83-men-fas-blu-083";

describe("resolveProductRoute", () => {
  it("accepts the canonical segment", () => {
    expect(
      resolveProductRoute("blue-black-check-shirt-83-men-fas-blu-083", product),
    ).toEqual({ kind: "ok" });
  });

  it("redirects an outdated slug to the canonical URL", () => {
    expect(resolveProductRoute("nome-errado-83-men-fas-blu-083", product)).toEqual({
      kind: "redirect",
      to: canonical,
    });
  });

  it("redirects a wrong sku to the canonical URL", () => {
    expect(
      resolveProductRoute("blue-black-check-shirt-83-men-fas-blu-999", product),
    ).toEqual({ kind: "redirect", to: canonical });
  });

  it("redirects a different casing to the canonical URL", () => {
    expect(
      resolveProductRoute("Blue-Black-Check-Shirt-83-MEN-FAS-BLU-083", product),
    ).toEqual({ kind: "redirect", to: canonical });
  });

  it("accepts a percent-encoded canonical segment", () => {
    expect(
      resolveProductRoute("blue%2Dblack-check-shirt-83-men-fas-blu-083", product),
    ).toEqual({ kind: "ok" });
  });

  it("is not found when the segment is not in the expected format", () => {
    expect(resolveProductRoute("qualquer-coisa", product)).toEqual({ kind: "not-found" });
  });

  it("is not found when there is no product", () => {
    expect(resolveProductRoute("x-1-bea-ess-ess-001", null)).toEqual({
      kind: "not-found",
    });
  });

  it("is not found when the product has another id", () => {
    expect(
      resolveProductRoute("blue-black-check-shirt-84-men-fas-blu-083", product),
    ).toEqual({ kind: "not-found" });
  });
});
