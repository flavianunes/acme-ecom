import Link from "next/link";

import type { DevBagDataset } from "./fixtures";

const STATES: { value: DevBagDataset | null; label: string }[] = [
  { value: null, label: "Demo data" },
  { value: "worst", label: "Worst case" },
  { value: "empty", label: "Empty" },
  { value: "one", label: "One" },
  { value: "sixty", label: "60 lines" },
  { value: "sold-out", label: "All sold out" },
  { value: "changed", label: "All changed" },
];

/**
 * Dev-only switch between the real bag and the stress-test datasets.
 * Plain chrome on purpose: it is not part of the design under test. It
 * scrolls sideways on a phone instead of covering the page.
 */
export function DevBagDataToggle({ current }: { current: DevBagDataset | null }) {
  return (
    <nav
      aria-label="Dataset (dev only)"
      className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100%-2rem)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-1 font-sans text-xs shadow"
    >
      {STATES.map((state) => (
        <Link
          key={state.label}
          href={state.value ? `/sacola?data=${state.value}` : "/sacola"}
          aria-current={current === state.value ? "true" : undefined}
          className="shrink-0 rounded-full px-3 py-1.5 whitespace-nowrap text-neutral-600 aria-[current=true]:bg-white aria-[current=true]:text-neutral-900 aria-[current=true]:shadow-sm"
        >
          {state.label}
        </Link>
      ))}
    </nav>
  );
}
