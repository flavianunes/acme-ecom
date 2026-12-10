import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import {
  getFashionCatalog,
  getFashionCategories,
} from "@/features/catalog/api/catalog-api";
import { getProduct } from "@/features/product/api/product-api";
import { ProductSkeleton } from "@/features/product/components/product-skeleton";
import { ProductView } from "@/features/product/components/product-view";
import { DevProductDataToggle } from "@/features/product/dev/data-toggle";
import {
  DEV_PRODUCT_DATASETS,
  isDevProductDataset,
} from "@/features/product/dev/fixtures";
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

  return {
    ...buildProductMetadata(product),
    alternates: { canonical: absoluteUrl(buildProductPath(product)) },
  };
}

async function ProductPage({ params, searchParams }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const product = await findProduct(slug);

  const route = resolveProductRoute(slug, product);
  if (!product || route.kind === "not-found") notFound();
  if (route.kind === "redirect") permanentRedirect(route.to);

  const [catalog, categories] = await Promise.all([
    getFashionCatalog(),
    getFashionCategories(),
  ]);

  // Development only: `?data=worst|empty|one` swaps the product for a
  // stress-test dataset (see features/product/dev). The check is a build-time
  // constant, so production never reads `searchParams` and stays static.
  const devData =
    process.env.NODE_ENV === "development" ? (await searchParams).data : undefined;
  const dataset = isDevProductDataset(devData) ? devData : null;
  const fixture = dataset ? DEV_PRODUCT_DATASETS[dataset]() : null;

  const shown = fixture?.product ?? product;
  const categoryName =
    fixture?.categoryName ??
    categories.find((category) => category.slug === product.category)?.name ??
    product.category;
  const breadcrumb = getProductBreadcrumb(shown, categoryName);
  const related = fixture?.related ?? getRelatedProducts(catalog, product);

  return (
    <>
      <ProductView product={shown} breadcrumb={breadcrumb} related={related} />
      <script
        type="application/ld+json"
        // Escaped by serializeJsonLd: API text cannot close the tag.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildProductJsonLd(shown, { categoryName })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(buildBreadcrumbJsonLd(breadcrumb)),
        }}
      />
      {process.env.NODE_ENV === "development" ? (
        <DevProductDataToggle path={buildProductPath(product)} current={dataset} />
      ) : null}
    </>
  );
}

/**
 * PDP at `/produto/[slug]-[id]-[sku]`. The URL is read inside Suspense, so an
 * address outside the prerendered list (an old slug, a wrong id) gets the
 * skeleton right away and the product streams in. Lookup is by id; any other
 * slug or sku redirects to the canonical URL.
 */
export default function Page({ params, searchParams }: PageProps<"/produto/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductPage params={params} searchParams={searchParams} />
    </Suspense>
  );
}
