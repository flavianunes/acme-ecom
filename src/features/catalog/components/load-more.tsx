"use client";

import { Loader2Icon } from "lucide-react";
import Link, { useLinkStatus } from "next/link";

import { setFocusIntent } from "@/components/layout/focus-intent";

import { productItemSelector } from "./product-item-selector";

function PendingIcon() {
  const { pending } = useLinkStatus();
  return pending ? (
    <Loader2Icon
      aria-hidden="true"
      className="size-4 animate-spin [animation-duration:700ms]"
    />
  ) : null;
}

/**
 * "Ver mais" is a real link to the next cumulative page, so it works without
 * JavaScript and the URL stays shareable. With JavaScript it keeps the scroll
 * position and moves focus to the first product that was added.
 */
export function LoadMore({ href, nextIndex }: { href: string; nextIndex: number }) {
  return (
    <Link
      href={href}
      scroll={false}
      onClick={(event) => {
        // Cmd/Ctrl/Shift/Alt-click opens another tab or window: this page does
        // not navigate, so there is no focus to move here.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        setFocusIntent(productItemSelector(nextIndex));
      }}
      className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100"
    >
      Ver mais produtos
      <PendingIcon />
    </Link>
  );
}
