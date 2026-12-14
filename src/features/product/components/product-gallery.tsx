"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import { ProductImage } from "@/features/catalog/components/product-image";
import { animateScrollLeft, easingFromToken } from "@/lib/animate-scroll";
import { cn } from "@/lib/utils";

/**
 * Width of the photo itself (the slide minus its `p-8` / `md:p-12` inset),
 * measured at 412, 900 and 1440px; from 1280px the container stops growing.
 */
const MAIN_SIZES =
  "(min-width: 1280px) 542px, (min-width: 768px) calc(50vw - 136px), calc(100vw - 96px)";

/** Movement on screen: 250ms on the `--ease-in-out` token, whatever the distance. */
const SLIDE_MS = 250;

/**
 * Main photo + thumbnails. The photos sit in a horizontal `scroll-snap` track,
 * so they swipe natively on touch screens; the thumbnails scroll the track
 * and the active photo follows whatever is actually on screen. Arrow keys
 * (and Home/End) move between thumbnails. The current photo is announced as
 * "Foto 2 de 4". With a single photo there are no thumbnails.
 *
 * Motion: a thumbnail click slides the track to the photo in 250ms on the
 * `--ease-in-out` token (spatial: you see which way it went; native smooth
 * scroll takes 450–800ms on its own curve). Keyboard changes jump instantly, as does everything
 * under `prefers-reduced-motion`. While a slide is in flight, the photos it
 * passes over do not take over the current state (no flicker, no extra
 * announcements); touching or scrolling the track hands control back.
 */
export function ProductGallery({ title, images }: { title: string; images: string[] }) {
  const count = images.length;
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stripRef = useRef<HTMLDivElement>(null);
  /** Photo a programmatic scroll is heading to; `null` when the user drives. */
  const targetRef = useRef<number | null>(null);
  /** Stops the slide in flight, if any. */
  const cancelSlideRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (count < 2 || !track || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = slideRefs.current.indexOf(entry.target as HTMLDivElement);
          if (index < 0) continue;
          if (targetRef.current !== null) {
            if (index !== targetRef.current) continue;
            targetRef.current = null;
          }
          setActive(index);
        }
      },
      { root: track, threshold: 0.6 },
    );
    for (const slide of slideRefs.current) if (slide) observer.observe(slide);

    const handBack = () => {
      cancelSlideRef.current?.();
      cancelSlideRef.current = null;
      targetRef.current = null;
    };
    track.addEventListener("pointerdown", handBack);
    track.addEventListener("wheel", handBack, { passive: true });
    return () => {
      handBack();
      observer.disconnect();
      track.removeEventListener("pointerdown", handBack);
      track.removeEventListener("wheel", handBack);
    };
  }, [count]);

  // A swipe to a photo whose thumbnail is scrolled away brings it into view
  // (horizontally only: the page itself never moves).
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[active];
    if (!strip || !thumb) return;
    const start = thumb.offsetLeft;
    const end = start + thumb.offsetWidth;
    if (start >= strip.scrollLeft && end <= strip.scrollLeft + strip.clientWidth) return;
    strip.scrollTo?.({ left: start - strip.clientWidth / 2 + thumb.offsetWidth / 2 });
  }, [active]);

  function goTo(index: number, { animate }: { animate: boolean }) {
    // The track is `relative`, so `offsetLeft` is measured from its start.
    const track = trackRef.current;
    const slide = slideRefs.current[index];
    setActive(index);
    if (!track || !slide) return;
    cancelSlideRef.current?.();
    cancelSlideRef.current = null;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const easing = animate && !reduce ? easingFromToken("--ease-in-out") : null;
    if (!easing) {
      targetRef.current = null;
      track.scrollTo?.({ left: slide.offsetLeft, behavior: "instant" });
      return;
    }
    targetRef.current = index !== active ? index : null;
    cancelSlideRef.current = animateScrollLeft(track, slide.offsetLeft, {
      duration: SLIDE_MS,
      easing,
    });
  }

  function onThumbKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    thumbRefs.current[target]?.focus();
    goTo(target, { animate: false });
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        ref={trackRef}
        role="region"
        aria-label="Fotos do produto"
        // With more than one photo the track scrolls, so it takes focus: arrow
        // keys then scroll it, also in Safari (axe: scrollable-region-focusable).
        tabIndex={count > 1 ? 0 : undefined}
        className="relative flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-3xl bg-muted [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, index) => (
          <div
            key={`${index}-${src}`}
            ref={(element) => {
              slideRefs.current[index] = element;
            }}
            className="relative aspect-square w-full shrink-0 snap-start"
          >
            <ProductImage
              src={src}
              alt={count > 1 ? `${title}, foto ${index + 1} de ${count}` : title}
              fill
              preload={index === 0}
              // The first photo is the PDP's LCP: fetched before the others.
              fetchPriority={index === 0 ? "high" : undefined}
              sizes={MAIN_SIZES}
              className="object-contain p-8 mix-blend-multiply md:p-12"
            />
          </div>
        ))}
      </div>

      {count > 1 ? (
        <>
          {/* Four thumbnails fill the row; with more, the row scrolls and the
              half-visible fifth one shows there is more. `p-1.5` is room for
              the 5px focus ring, which the scroll container would clip;
              `scroll-px-1.5` keeps snapping from scrolling that room away. */}
          <div
            ref={stripRef}
            className="relative -m-1.5 flex snap-x scroll-px-1.5 [scrollbar-width:none] gap-3 overflow-x-auto p-1.5 [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, index) => (
              <button
                key={`${index}-${src}`}
                ref={(element) => {
                  thumbRefs.current[index] = element;
                }}
                type="button"
                aria-label={`Foto ${index + 1} de ${count}`}
                aria-current={index === active ? "true" : undefined}
                tabIndex={index === active ? 0 : -1}
                onClick={() => goTo(index, { animate: true })}
                onKeyDown={(event) => onThumbKeyDown(event, index)}
                className={cn(
                  "relative aspect-square shrink-0 snap-start overflow-hidden rounded-2xl bg-muted ring-offset-2 ring-offset-background transition-[box-shadow,opacity,scale] duration-150 [transition-timing-function:ease,ease,var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100",
                  count > 4 ? "w-[calc((100%-3rem)/4.5)]" : "w-[calc((100%-2.25rem)/4)]",
                  index === active
                    ? "ring-2 ring-foreground"
                    : "opacity-70 pointer-fine:hover:opacity-100",
                )}
              >
                <ProductImage
                  src={src}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-contain p-2 mix-blend-multiply"
                />
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            Foto {active + 1} de {count}
          </p>
        </>
      ) : null}
    </div>
  );
}
