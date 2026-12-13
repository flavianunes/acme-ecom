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

export const SITE_NAME = "Acme";

/**
 * Open Graph fields every page shares. A page that sets `openGraph` replaces
 * the layout's whole object (metadata is not deep-merged), so it spreads these.
 */
export const OPEN_GRAPH_DEFAULTS = {
  siteName: SITE_NAME,
  locale: "pt_BR",
  type: "website",
} as const;
