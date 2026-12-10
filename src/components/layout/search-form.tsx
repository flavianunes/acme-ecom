"use client";

import { SearchIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchFormFieldsProps = {
  className?: string;
  defaultValue?: string;
};

/**
 * Formulário GET comum: a busca funciona antes da hidratação e sem JavaScript.
 * Enviar navega para a vitrine com `?q=` (e, por não levar `pagina`, volta à página 1).
 */
export function SearchFormFields({ className, defaultValue }: SearchFormFieldsProps) {
  return (
    <form
      role="search"
      aria-label="Buscar produtos"
      action="/"
      method="get"
      className={cn("flex w-full items-center gap-2", className)}
    >
      <label htmlFor="site-search" className="sr-only">
        Buscar produtos
      </label>
      <Input
        id="site-search"
        name="q"
        type="search"
        placeholder="Buscar produtos"
        autoComplete="off"
        enterKeyHint="search"
        defaultValue={defaultValue}
        key={defaultValue}
        className="h-11"
      />
      <Button type="submit" variant="outline" size="icon" className="size-11 shrink-0">
        <SearchIcon aria-hidden="true" />
        <span className="sr-only">Buscar</span>
      </Button>
    </form>
  );
}

/** Mantém o campo sincronizado com o `?q=` atual após navegações no cliente. */
export function SearchForm({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  return (
    <SearchFormFields className={className} defaultValue={searchParams.get("q") ?? ""} />
  );
}
