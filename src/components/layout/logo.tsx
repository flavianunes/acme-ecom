import Link from "next/link";

import { cn } from "@/lib/utils";

/** Marca da Acme: monograma em SVG + nome. Puramente decorativo para leitores de tela. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={cn("size-7", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M9 23 16 8l7 15M11.6 17.5h8.8"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Acme, página inicial"
      className="inline-flex min-h-11 items-center gap-2 rounded-md text-xl font-extrabold tracking-tight"
    >
      <LogoMark />
      <span aria-hidden="true">Acme</span>
    </Link>
  );
}
