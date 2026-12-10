"use client";

import { useEffect, useRef, useState } from "react";

type Reveal = "static" | "waiting" | "shown";

/**
 * Oversized wordmark that rises into view the first time it is scrolled to.
 * Server HTML (and no-JS) shows it as is; after hydration it only hides while
 * it is still off screen, so it never flickers. Static with reduced motion.
 */
export function FooterWordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [reveal, setReveal] = useState<Reveal>("static");

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setReveal((current) => (current === "waiting" ? "shown" : current));
          observer.disconnect();
        } else {
          setReveal("waiting");
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <p
      ref={ref}
      aria-hidden="true"
      data-reveal={reveal}
      className="-mb-[0.18em] text-center text-[27vw] leading-none font-extrabold tracking-tighter select-none data-[reveal=shown]:transition-[translate,opacity] data-[reveal=shown]:duration-300 data-[reveal=shown]:ease-out data-[reveal=waiting]:translate-y-1/4 data-[reveal=waiting]:opacity-0"
    >
      Acme
    </p>
  );
}
