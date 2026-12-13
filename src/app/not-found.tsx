import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Any address outside the routes: same layout and link as the product 404. */
export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-muted-foreground">
        O endereço pode estar errado ou a página saiu do ar.
      </p>
      <Button asChild className="h-11 rounded-full px-6">
        <Link href="/">Ver a vitrine</Link>
      </Button>
    </section>
  );
}
