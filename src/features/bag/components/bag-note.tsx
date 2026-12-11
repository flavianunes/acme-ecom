import { InfoIcon } from "lucide-react";
import type { ReactNode } from "react";

/** A discreet one-line notice above the bag lines (catalog or storage trouble). */
export function BagNote({ children }: { children: ReactNode }) {
  return (
    <p data-bag-shift className="flex gap-2 text-sm text-muted-foreground">
      <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
