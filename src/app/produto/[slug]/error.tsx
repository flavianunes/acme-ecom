"use client";

import { Button } from "@/components/ui/button";

/** PDP error boundary: the product could not be loaded (API down, broken payload). */
export default function ProductError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center"
    >
      <h1 className="text-2xl font-bold">Não foi possível carregar o produto</h1>
      <p className="text-muted-foreground">
        A loja não conseguiu falar com o catálogo agora. Tente de novo em alguns
        instantes.
      </p>
      <Button type="button" onClick={() => retry()} className="h-11 rounded-full px-6">
        Tentar novamente
      </Button>
    </section>
  );
}
