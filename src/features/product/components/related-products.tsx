import { ProductCard } from "@/features/catalog/components/product-card";
import type { ProductSummary } from "@/features/catalog/model/product";

/** "Você também pode gostar": up to four cards; the section hides when empty. */
export function RelatedProducts({ products }: { products: ProductSummary[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="relacionados-titulo" className="flex flex-col gap-6">
      <h2
        id="relacionados-titulo"
        className="text-2xl font-extrabold tracking-tight md:text-3xl"
      >
        Você também pode gostar
      </h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} headingLevel="h3" />
          </li>
        ))}
      </ul>
    </section>
  );
}
