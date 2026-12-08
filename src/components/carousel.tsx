import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/20/solid";

import { type Artist } from "~/data/artists";
import { scrollBehavior } from "~/utils/motion";

export type CarouselHandle = {
  next: () => void;
  prev: () => void;
};

type CarouselProps = {
  artist: Artist;
  /** True when this artist is on screen or next to it: only then load photos. */
  isNear: boolean;
  /** What the next button does once you're on the last photo. */
  onFinish: () => void;
  finishLabel: string;
  finishDirection: "down" | "up";
};

const IMAGE_SIZES =
  "(min-width: 1280px) 768px, (min-width: 1024px) 672px, (min-width: 640px) 448px, calc(100vw - 2rem)";

const iconButton =
  "grid h-8 w-8 place-items-center rounded-full border border-neutral-300 text-neutral-700 transition hover:border-black hover:bg-black hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-30 dark:border-neutral-600 dark:text-neutral-200 dark:hover:border-white dark:hover:bg-white dark:hover:text-black dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900";

const Carousel = forwardRef<CarouselHandle, CarouselProps>(function Carousel(
  { artist, isNear, onFinish, finishLabel, finishDirection },
  ref
) {
  const trackRef = useRef<HTMLDivElement>(null);
  const photoCount = artist.photos.length;
  const slideCount = photoCount + 1; // title card + photos

  // `index` is the slide in view. `target` remembers where a button press is
  // headed, so pressing twice quickly moves two slides, not one.
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const targetRef = useRef<number | null>(null);

  // Photos load around the slide you're on (one behind, two ahead) and stay
  // loaded. Jumping several photos at once loads where you land, not every
  // photo scrolled past on the way.
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const loadAround = useCallback(
    (slide: number) => {
      setLoaded((prev) => {
        const want = [slide - 1, slide, slide + 1, slide + 2].filter(
          (s) => s >= 1 && s < slideCount
        );
        if (want.every((s) => prev.has(s))) return prev;
        return new Set([...prev, ...want]);
      });
    },
    [slideCount]
  );
  useEffect(() => {
    if (isNear && targetRef.current === null) loadAround(index);
  }, [isNear, index, loadAround]);

  const goTo = useCallback(
    (slide: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(slideCount - 1, slide));
      loadAround(clamped);
      targetRef.current = clamped;
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: scrollBehavior(),
      });
    },
    [slideCount, loadAround]
  );

  const step = useCallback(
    (delta: number) => goTo((targetRef.current ?? indexRef.current) + delta),
    [goTo]
  );

  useImperativeHandle(
    ref,
    () => ({ next: () => step(1), prev: () => step(-1) }),
    [step]
  );

  // Track which slide is showing, whether it got there by swipe, trackpad,
  // keyboard or button.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const current = Math.round(track.scrollLeft / track.clientWidth);
      indexRef.current = current;
      setIndex(current);
      if (targetRef.current === current) targetRef.current = null;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScrollEnd = () => {
      targetRef.current = null;
      loadAround(indexRef.current);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onScrollEnd);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onScrollEnd);
    };
  }, [loadAround]);

  const firstPhoto = artist.photos[0];
  const ratio = firstPhoto ? firstPhoto.width / firstPhoto.height : 1;
  const atEnd = index >= slideCount - 1;
  const FinishIcon = finishDirection === "down" ? ChevronDownIcon : ArrowUpIcon;

  return (
    <div
      className="carousel-stage flex min-h-0 w-full max-w-md flex-1 flex-col items-center justify-center lg:max-w-2xl xl:max-w-3xl"
      style={{ "--ratio": ratio } as React.CSSProperties}
    >
      <div className="carousel-frame relative overflow-hidden rounded-md bg-white shadow-lg ring-1 ring-black/5 dark:bg-neutral-800 dark:ring-white/10">
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${artist.name} photos`}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black dark:focus-visible:ring-white"
        >
          <div className="flex h-full w-full shrink-0 snap-center snap-always flex-col items-center justify-center gap-2 p-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {artist.name}
            </h2>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {photoCount} photos
            </p>
            <button
              type="button"
              onClick={() => goTo(1)}
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-black py-2 pl-4 pr-3 text-sm font-semibold text-white transition hover:bg-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-neutral-200 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-800"
            >
              View photos
              <ChevronRightIcon className="h-4 w-4" aria-hidden />
            </button>
            <p className="mt-1 text-xs text-neutral-400 [@media(pointer:coarse)]:hidden">
              or scroll sideways, or use the ← → keys
            </p>
            <p className="mt-1 hidden text-xs text-neutral-400 [@media(pointer:coarse)]:block">
              or swipe left
            </p>
          </div>

          {artist.photos.map((image, i) => {
            const slide = i + 1;
            return (
              <div
                key={image.src}
                className="relative h-full w-full shrink-0 snap-center snap-always"
                role="group"
                aria-roledescription="slide"
                aria-label={`Photo ${slide} of ${photoCount}`}
              >
                {loaded.has(slide) && (
                  <Image
                    src={image}
                    alt={`${artist.name}, photo ${slide} of ${photoCount}`}
                    fill
                    sizes={IMAGE_SIZES}
                    placeholder="blur"
                    loading="eager"
                    draggable={false}
                    style={{ objectFit: "contain" }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="carousel-controls flex items-center gap-3">
        <p className="w-16 shrink-0 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          {index === 0 ? `${photoCount} photos` : `${index} / ${photoCount}`}
        </p>

        <div className="no-scrollbar flex min-w-0 flex-1 justify-center overflow-x-auto">
          {artist.photos.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => goTo(i + 1)}
              aria-label={`Go to photo ${i + 1}`}
              aria-current={index === i + 1 ? "true" : undefined}
              className="group grid h-6 w-5 shrink-0 place-items-center focus:outline-none"
            >
              <span
                className={`block h-1.5 rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-black group-focus-visible:ring-offset-1 dark:group-focus-visible:ring-white ${
                  index === i + 1
                    ? "w-4 bg-black dark:bg-white"
                    : "w-1.5 bg-neutral-300 group-hover:bg-neutral-500 dark:bg-neutral-600 dark:group-hover:bg-neutral-400"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={index === 0}
            aria-label="Previous photo"
            className={iconButton}
          >
            <ChevronLeftIcon className="h-5 w-5" aria-hidden />
          </button>
          {atEnd ? (
            <button
              type="button"
              onClick={onFinish}
              aria-label={finishLabel}
              title={finishLabel}
              className={iconButton}
            >
              <FinishIcon className="h-5 w-5" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className={iconButton}
            >
              <ChevronRightIcon className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default Carousel;
