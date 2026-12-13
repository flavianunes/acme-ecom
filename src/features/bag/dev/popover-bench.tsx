"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useBagFeedbackStore } from "../store/bag-feedback-store";
import { useBagStore } from "../store/bag-store";
import { DevBagItems } from "./dev-bag-items";
import {
  DEV_POPOVER_CASES,
  type DevPopoverCase,
  type DevPopoverCaseName,
  isDevPopoverCase,
} from "./popover-fixtures";

const STATES: { value: DevPopoverCaseName | null; label: string }[] = [
  { value: null, label: "Demo data" },
  { value: "long", label: "Long name" },
  { value: "price", label: "Extreme price" },
  { value: "broken", label: "Broken image" },
  { value: "non-latin", label: "Non-Latin" },
  { value: "stock-limit", label: "Stock limit" },
  { value: "burst", label: "Burst" },
  { value: "one", label: "One" },
];

/** Publishes each add the way `useAddToBag` does, `intervalMs` apart. */
export function replayAdds({ adds, intervalMs = 0 }: DevPopoverCase) {
  const timers = adds.map(({ product, result }, index) =>
    window.setTimeout(() => {
      if (result === "added") useBagStore.getState().add(product);
      useBagFeedbackStore.getState().show(product, result);
    }, index * intervalMs),
  );
  return () => timers.forEach((timer) => window.clearTimeout(timer));
}

function Replay({ fixture }: { fixture: DevPopoverCase }) {
  const [run, setRun] = useState(0);

  // After `DevBagItems` (an earlier sibling) has put the bag in place.
  useEffect(() => replayAdds(fixture), [fixture, run]);

  return (
    <button
      type="button"
      onClick={() => setRun((value) => value + 1)}
      className="shrink-0 rounded-full bg-neutral-900 px-3 py-1.5 whitespace-nowrap text-white"
    >
      Replay
    </button>
  );
}

/**
 * Dev only: `?popover=<case>` on any page puts a stress-test bag in the store
 * (in memory, see `DevBagItems`) and replays the case's adds, so the popover
 * and the header badge can be checked against the worst realistic data. The
 * bar only shows while a case is on, above the pages' own dataset toggles.
 * Plain chrome on purpose: it is not part of the design under test.
 */
export function DevPopoverBench() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get("popover");
  const current = isDevPopoverCase(value) ? value : null;
  const fixture = useMemo(
    () => (current ? DEV_POPOVER_CASES[current]() : null),
    [current],
  );

  if (!current || !fixture) return null;

  function hrefFor(state: DevPopoverCaseName | null) {
    const params = new URLSearchParams(searchParams);
    if (state) params.set("popover", state);
    else params.delete("popover");
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  return (
    <>
      <DevBagItems key={current} items={fixture.items} />
      <nav
        aria-label="Popover case (dev only)"
        className="fixed bottom-16 left-1/2 z-50 flex max-w-[calc(100%-2rem)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full bg-neutral-200 p-1 font-sans text-xs shadow"
      >
        {STATES.map((state) => (
          <Link
            key={state.label}
            href={hrefFor(state.value)}
            scroll={false}
            aria-current={current === state.value ? "true" : undefined}
            className="shrink-0 rounded-full px-3 py-1.5 whitespace-nowrap text-neutral-600 aria-[current=true]:bg-white aria-[current=true]:text-neutral-900 aria-[current=true]:shadow-sm"
          >
            {state.label}
          </Link>
        ))}
        <Replay key={current} fixture={fixture} />
      </nav>
    </>
  );
}
