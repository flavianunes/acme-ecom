"use client";

import {
  createContext,
  use,
  useTransition,
  type ReactNode,
  type TransitionStartFunction,
} from "react";

import { cn } from "@/lib/utils";

type CatalogTransition = { isPending: boolean; startTransition: TransitionStartFunction };

const CatalogTransitionContext = createContext<CatalogTransition | null>(null);

/** Shares one navigation transition between the controls and the results. */
export function CatalogTransitionProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  return (
    <CatalogTransitionContext value={{ isPending, startTransition }}>
      {children}
    </CatalogTransitionContext>
  );
}

export function useCatalogTransition() {
  const context = use(CatalogTransitionContext);
  if (!context) throw new Error("useCatalogTransition needs a CatalogTransitionProvider");
  return context;
}

/** Results region: marked busy and dimmed while a sort change is loading. */
export function CatalogResults({ children }: { children: ReactNode }) {
  const { isPending } = useCatalogTransition();
  return (
    <div
      aria-busy={isPending}
      className={cn(
        "transition-opacity duration-200 ease-out",
        isPending && "opacity-60",
      )}
    >
      {children}
    </div>
  );
}
