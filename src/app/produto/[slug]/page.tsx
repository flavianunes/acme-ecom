import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import {
  getFashionCatalog,
  getFashionCategories,
} from "@/features/catalog/api/catalog-api";
import { getProduct } from "@/features/product/api/product-api";
import { ProductView } from "@/features/product/components/product-view";
import { DevProductData } from "@/features/product/dev/dev-product-data";
import { getProductBreadcrumb } from "@/features/product/lib/product-breadcrumb";
import { buildProductMetadata } from "@/features/product/lib/product-metadata";
import {
  buildProductPath,
  buildProductSegment,
  parseProductSegment,
} from "@/features/product/lib/product-url";
import { getRelatedProducts } from "@/features/product/lib/related-products";
import { resolveProductRoute } from "@/features/product/lib/resolve-product-route";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  serializeJsonLd,
} from "@/features/product/lib/structured-data";
import { absoluteUrl } from "@/lib/site";

/**
 * The whole PDP must come from static output. Besides keeping it on the CDN,
 * this makes a slug outside the prerendered list wait for its complete page
 * instead of getting the route's generic shell, so `notFound()` and
 * `permanentRedirect()` still set a real 404 or 308 on the first request.
 */
export const ensureStatic = "navigation";

/**
 * The page reads `params` at the top (the whole PDP depends on the product),
 * so there is no App Shell shared by every product link. A client navigation
 * fetches the product's prerendered page instead, which is static output.
 * Wrapping the read in Suspense would bring the shell back, but it would also
 * hide the product in the initial HTML until a script reveals it (the photo is
 * the LCP).
 */
export const instant = false;

/** Every fashion product is prerendered at build time (and revalidated hourly). */
export async function generateStaticParams() {
  const catalog = await getFashionCatalog();
  return catalog.map((product) => ({ slug: buildProductSegment(product) }));
}

async function findProduct(segment: string) {
  const parts = parseProductSegment(segment);
  return parts ? getProduct(parts.id) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const product = await findProduct((await params).slug);
  if (!product) return { title: "Produto não encontrado" };

  return buildProductMetadata(product, absoluteUrl(buildProductPath(product)));
}

async function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const product = await findProduct(slug);

  const route = resolveProductRoute(slug, product);
  if (!product || route.kind === "not-found") notFound();
  if (route.kind === "redirect") permanentRedirect(route.to);

  const [catalog, categories] = await Promise.all([
    getFashionCatalog(),
    getFashionCategories(),
  ]);

  const categoryName =
    categories.find((category) => category.slug === product.category)?.name ??
    product.category;
  const breadcrumb = getProductBreadcrumb(product, categoryName);
  const view = (
    <ProductView
      product={product}
      breadcrumb={breadcrumb}
      related={getRelatedProducts(catalog, product)}
    />
  );

  return (
    <>
      {/* Development only: `?data=` stress-test datasets, read in the browser
          (see DevProductData). The check is a build-time constant. */}
      {process.env.NODE_ENV === "development" ? (
        <Suspense fallback={view}>
          <DevProductData path={buildProductPath(product)}>{view}</DevProductData>
        </Suspense>
      ) : (
        view
      )}
      <script
        type="application/ld+json"
        // Escaped by serializeJsonLd: API text cannot close the tag.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildProductJsonLd(product, { categoryName })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumbJsonLd(breadcrumb)),
        }}
      />
    </>
  );
}

/**
 * PDP at `/produto/[slug]-[id]-[sku]`. Every product is prerendered from
 * `generateStaticParams` and its data is cached, so the page reads the URL
 * outside Suspense: the product is part of the static HTML, painted with the
 * first bytes instead of revealed by script after the shell (the photo is the
 * LCP). An address outside the prerendered list (an old slug, a wrong id) is
 * resolved before anything is sent (see `ensureStatic`), so it gets a real
 * 308 or 404. Lookup is by id; any other slug or sku redirects to the
 * canonical URL.
 */
export default ProductPage;
