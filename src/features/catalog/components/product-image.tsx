"use client";

import { ShoppingBagIcon } from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * Product photo with a quiet fallback: a URL that 404s shows a neutral bag
 * icon on the tile background instead of the browser's broken-image frame.
 * A preloaded photo can fail before React hydrates (so `onError` never
 * fires); the ref catches that case on mount.
 */
export function ProductImage(props: Omit<ImageProps, "onError">) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="absolute inset-0 grid place-items-center text-muted-foreground">
        <ShoppingBagIcon aria-hidden="true" className="size-10" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line jsx-a11y/alt-text -- alt comes from the caller (decorative here)
    <Image
      {...props}
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0 && image.currentSrc)
          setFailed(true);
      }}
      onError={() => setFailed(true)}
    />
  );
}
