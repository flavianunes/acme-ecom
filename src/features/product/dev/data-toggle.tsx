import Link from "next/link";

import type { DevProductDataset } from "./fixtures";

const STATES: { value: DevProductDataset | null; label: string }[] = [
  { value: null, label: "Demo data" },
  { value: "worst", label: "Worst case" },
  { value: "empty", label: "Empty" },
  { value: "one", label: "One" },
];

/**
 * Dev-only switch between the real product and the stress-test datasets.
 * Plain chrome on purpose: it is not part of the design under test.
 */
export function DevProductDataToggle({
  path,
  current,
}: {
  path: string;
  current: DevProductDataset | null;
}) {
  return (
    <nav
      aria-label="Dataset (dev only)"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-0.5 rounded-full bg-neutral-200 p-1 font-sans text-xs shadow"
    >
      {STATES.map((state) => (
        <Link
          key={state.label}
          href={state.value ? `${path}?data=${state.value}` : path}
          aria-current={current === state.value ? "true" : undefined}
          className="rounded-full px-3 py-1.5 whitespace-nowrap text-neutral-600 aria-[current=true]:bg-white aria-[current=true]:text-neutral-900 aria-[current=true]:shadow-sm"
        >
          {state.label}
        </Link>
      ))}
    </nav>
  );
}
