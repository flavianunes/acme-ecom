/**
 * DummyJSON base URL. Can be overridden with an environment variable, for
 * example to simulate API failures in development.
 */
export const DUMMYJSON_BASE_URL =
  process.env.DUMMYJSON_BASE_URL?.replace(/\/+$/, "") || "https://dummyjson.com";

export function dummyJsonUrl(path: string, params?: Record<string, string>) {
  const url = new URL(`${DUMMYJSON_BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  }
  return url;
}
