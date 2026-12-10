/**
 * Public origin of the store, used for absolute URLs (structured data,
 * canonical links). `NEXT_PUBLIC_SITE_URL` wins; on Vercel the production
 * domain is the fallback, and locally the dev server.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

/** "/produto/x" → "https://store.example/produto/x". */
export function absoluteUrl(path: string, origin: string = SITE_URL) {
  return new URL(path, `${origin}/`).toString();
}
