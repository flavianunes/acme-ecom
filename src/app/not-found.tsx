import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-muted-foreground">
        O endereço pode ter mudado ou o produto não está mais disponível.
      </p>
      <Button asChild className="h-11">
        <Link href="/">Voltar para a vitrine</Link>
      </Button>
    </section>
  );
}
