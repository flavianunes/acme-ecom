// @vitest-environment node
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { server } from "@/test/msw/server";

import { ApiError, fetchJson, isApiError } from "./http";

const URL_UNDER_TEST = "https://api.test/items";
const schema = z.object({ id: z.number(), name: z.string() });

async function captureError(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error("The promise should have rejected");
}

describe("fetchJson", () => {
  it("returns the validated body when the response is 200 and matches the schema", async () => {
    server.use(
      http.get(URL_UNDER_TEST, () => HttpResponse.json({ id: 1, name: "Camisa" })),
    );

    await expect(fetchJson(URL_UNDER_TEST, schema)).resolves.toEqual({
      id: 1,
      name: "Camisa",
    });
  });

  it.each([404, 500])("maps HTTP %i to an http ApiError", async (status) => {
    server.use(http.get(URL_UNDER_TEST, () => new HttpResponse(null, { status })));

    const error = await captureError(fetchJson(URL_UNDER_TEST, schema));

    expect(isApiError(error)).toBe(true);
    expect(error).toMatchObject({ kind: "http", status });
  });

  it("maps an off-contract payload to a contract ApiError", async () => {
    server.use(http.get(URL_UNDER_TEST, () => HttpResponse.json({ id: "1" })));

    const error = await captureError(fetchJson(URL_UNDER_TEST, schema));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ kind: "contract", status: 200 });
    expect((error as ApiError).cause).toBeInstanceOf(z.ZodError);
  });

  it("maps a non-JSON body to a contract ApiError", async () => {
    server.use(http.get(URL_UNDER_TEST, () => HttpResponse.text("<html>")));

    await expect(fetchJson(URL_UNDER_TEST, schema)).rejects.toMatchObject({
      kind: "contract",
    });
  });

  it("maps a network failure to a network ApiError", async () => {
    server.use(http.get(URL_UNDER_TEST, () => HttpResponse.error()));

    const error = await captureError(fetchJson(URL_UNDER_TEST, schema));

    expect(error).toMatchObject({ kind: "network", status: undefined });
    expect((error as Error).message).toMatch(/Network failure/);
  });

  it("aborts on timeout and returns a network ApiError", async () => {
    server.use(
      http.get(URL_UNDER_TEST, async () => {
        await delay("infinite");
        return HttpResponse.json({});
      }),
    );

    const error = await captureError(
      fetchJson(URL_UNDER_TEST, schema, { timeoutMs: 20 }),
    );

    expect(error).toMatchObject({ kind: "network" });
    expect((error as Error).message).toMatch(/Timed out after 20 ms/);
  });

  it("sends Accept: application/json", async () => {
    let accept: string | null = null;
    server.use(
      http.get(URL_UNDER_TEST, ({ request }) => {
        accept = request.headers.get("accept");
        return HttpResponse.json({ id: 1, name: "x" });
      }),
    );

    await fetchJson(URL_UNDER_TEST, schema);

    expect(accept).toBe("application/json");
  });
});
