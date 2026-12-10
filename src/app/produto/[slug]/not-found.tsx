import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Produto não encontrado</h1>
      <p className="text-muted-foreground">
        O endereço pode estar errado ou o produto saiu da loja.
      </p>
      <Button asChild className="h-11 rounded-full px-6">
        <Link href="/">Ver a vitrine</Link>
      </Button>
    </section>
  );
}
