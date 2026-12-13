"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * Bag error boundary, for unexpected errors only: a catalog outage is handled
 * inside the page (saved prices and a notice). The saved bag is untouched.
 */
export default function BagError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center"
    >
      <h1 className="text-2xl font-bold">Não foi possível mostrar a sacola</h1>
      <p className="text-muted-foreground">
        Seus produtos continuam salvos neste navegador. Tente de novo em alguns instantes.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={() => retry()} className="h-11 rounded-full px-6">
          Tentar novamente
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full px-6">
          <Link href="/">Continuar comprando</Link>
        </Button>
      </div>
    </section>
  );
}
