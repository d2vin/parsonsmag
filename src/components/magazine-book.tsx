import React, { useCallback, useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import {
  ArrowPathIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/20/solid";

import cover from "~/assets/cover.jpg";
import { artists, getArtist, photo } from "~/data/artists";

type Page =
  | { kind: "cover" }
  | { kind: "contents" }
  | { kind: "opener"; slug: string; image: StaticImageData }
  | { kind: "photo"; slug: string; image: StaticImageData }
  | {
      kind: "spread";
      slug: string;
      image: StaticImageData;
      half: "left" | "right";
    }
  | { kind: "blank" }
  | { kind: "back-cover" };

/**
 * Every page in reading order. Consecutive pairs are the front and back of one
 * sheet ("leaf"); an open spread shows the back of one leaf on the left and
 * the front of the next on the right. Mostly photos, with a few plain white
 * pages so it reads like a printed magazine.
 */
const PAGES: Page[] = [
  { kind: "cover" },
  { kind: "contents" }, // 1
  { kind: "opener", slug: "zach-cooke", image: photo("zach-cooke", 0) },
  {
    kind: "spread",
    slug: "zach-cooke",
    image: photo("zach-cooke", 1),
    half: "left",
  },
  {
    kind: "spread",
    slug: "zach-cooke",
    image: photo("zach-cooke", 1),
    half: "right",
  },
  { kind: "photo", slug: "nico-daniels", image: photo("nico-daniels", 0) }, // 5
  { kind: "photo", slug: "nico-daniels", image: photo("nico-daniels", 1) },
  { kind: "photo", slug: "nico-daniels", image: photo("nico-daniels", 5) },
  { kind: "photo", slug: "nico-daniels", image: photo("nico-daniels", 6) },
  { kind: "photo", slug: "kimani-worghs", image: photo("kimani-worghs", 0) }, // 9
  { kind: "photo", slug: "kimani-worghs", image: photo("kimani-worghs", 1) },
  { kind: "photo", slug: "kimani-worghs", image: photo("kimani-worghs", 2) },
  { kind: "photo", slug: "kimani-worghs", image: photo("kimani-worghs", 3) },
  { kind: "blank" }, // 13
  { kind: "photo", slug: "pixelmouth", image: photo("pixelmouth", 0) },
  { kind: "photo", slug: "pixelmouth", image: photo("pixelmouth", 2) },
  { kind: "photo", slug: "pixelmouth", image: photo("pixelmouth", 3) },
  { kind: "back-cover" },
];

const LEAF_COUNT = PAGES.length / 2;
const INNER_PAGE_COUNT = PAGES.length - 2;

/** Each artist's first page, for the contents page. */
const CONTENTS = artists.map(({ slug, name }) => ({
  name,
  page: PAGES.findIndex((p) => "slug" in p && p.slug === slug),
}));

/** How many leaves must be turned to see page `page`. */
const spreadFor = (page: number) => Math.ceil(page / 2);

const clampTurn = (n: number) => Math.max(0, Math.min(LEAF_COUNT, n));

const PAGE_SIZES = "(min-width: 773px) 340px, 44vw";
const SPREAD_SIZES = "(min-width: 773px) 680px, 88vw";

/** Rotation of leaf `i` around the spine, in degrees. */
const leafAngle = (i: number, turned: number, peek: boolean) => {
  if (turned === 0) {
    // Closed: seen at an angle with the page edges fanning out behind the
    // cover. Hovering opens it a little.
    const [first, last] = peek ? [-80, -14] : [-40, -22];
    return first + ((last - first) * i) / (LEAF_COUNT - 1);
  }
  // Open: turned leaves lie on the left, the rest on the right. Each sits a
  // fraction of a degree from the next so the stack has some thickness.
  return i < turned
    ? -180 + 0.6 + 0.35 * i
    : -(0.6 + 0.35 * (LEAF_COUNT - 1 - i));
};

/** Stagger leaves when several turn at once, so they riffle. */
const leafDelay = (i: number, from: number, to: number) => {
  if (to > from && i >= from && i < to) return (i - from) * 90;
  if (to < from && i >= to && i < from) return (from - 1 - i) * 90;
  return 0;
};

const pad = (n: number) => String(n).padStart(2, "0");

const Folio = ({ page }: { page: number }) => (
  <span
    className={`absolute bottom-[4%] text-[0.6em] tabular-nums tracking-wider text-neutral-400 ${
      page % 2 ? "left-[7%]" : "right-[7%]"
    }`}
  >
    {pad(page)}
  </span>
);

const PageImage = ({
  image,
  alt,
  sizes,
  load,
  fit = "cover",
}: {
  image: StaticImageData;
  alt: string;
  sizes: string;
  load: boolean;
  fit?: "cover" | "contain";
}) =>
  load ? (
    <Image
      src={image}
      alt={alt}
      fill
      sizes={sizes}
      placeholder="blur"
      draggable={false}
      style={{ objectFit: fit }}
    />
  ) : (
    // Until it's this page's turn to load, show the tiny blurred preview.
    <div
      aria-hidden
      className="absolute inset-0 bg-center bg-no-repeat"
      style={{
        backgroundImage: image.blurDataURL
          ? `url(${image.blurDataURL})`
          : undefined,
        backgroundSize: fit,
      }}
    />
  );

type PageContentProps = {
  page: Page;
  index: number;
  load: boolean;
  visible: boolean;
  onJump: (page: number) => void;
};

const PageContent = ({
  page,
  index,
  load,
  visible,
  onJump,
}: PageContentProps) => {
  switch (page.kind) {
    case "cover":
      return (
        <>
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes={PAGE_SIZES}
            placeholder="blur"
            draggable={false}
            style={{ objectFit: "cover" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40" />
          <span className="absolute left-[5%] top-[4%] text-[2.6em] font-bold leading-none tracking-tight text-white">
            PARSONS
          </span>
          <span className="absolute bottom-[4%] right-[5%] text-[2.6em] font-bold leading-none tracking-tight text-white">
            MAGAZINE
          </span>
        </>
      );

    case "contents":
      return (
        <>
          <div className="absolute inset-0 flex flex-col px-[9%] pb-[12%] pt-[11%]">
            <p className="text-[0.65em] font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Contents
            </p>
            <ol className="mt-[14%] space-y-[0.8em] font-serif">
              {CONTENTS.map(({ name, page: target }) => (
                <li key={name}>
                  <button
                    type="button"
                    tabIndex={visible ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onJump(target);
                    }}
                    className="flex w-full items-baseline gap-[0.7em] text-left text-[1.2em] leading-tight decoration-1 underline-offset-2 hover:underline focus:outline-none focus-visible:underline"
                  >
                    <span className="font-sans text-[0.55em] tabular-nums text-neutral-400">
                      {pad(target)}
                    </span>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-auto text-[0.75em] font-bold tracking-tight">
              PARSONS MAGAZINE
            </p>
          </div>
          <Folio page={index} />
        </>
      );

    case "opener":
      return (
        <>
          <div className="absolute inset-0 px-[8%] pt-[12%]">
            <h3 className="text-[2em] font-bold leading-none tracking-tight">
              {getArtist(page.slug).name}
            </h3>
            <div className="relative mt-[16%] aspect-[16/9] w-full">
              <PageImage
                image={page.image}
                alt={`${getArtist(page.slug).name}, page ${index}`}
                sizes={PAGE_SIZES}
                load={load}
              />
            </div>
          </div>
          <Folio page={index} />
        </>
      );

    case "photo":
      return (
        <PageImage
          image={page.image}
          alt={`${getArtist(page.slug).name}, page ${index}`}
          sizes={PAGE_SIZES}
          load={load}
        />
      );

    case "spread":
      // One picture across both pages: each half shows its side of it.
      return (
        <>
          <div
            className={`absolute inset-y-[14%] w-[184%] ${
              page.half === "left" ? "left-[8%]" : "right-[8%]"
            }`}
          >
            <PageImage
              image={page.image}
              alt={
                page.half === "left"
                  ? `${getArtist(page.slug).name}, pages ${index}–${index + 1}`
                  : ""
              }
              sizes={SPREAD_SIZES}
              load={load}
              fit="contain"
            />
          </div>
          <Folio page={index} />
        </>
      );

    case "blank":
      return <Folio page={index} />;

    case "back-cover":
      return (
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-b from-neutral-800 to-neutral-900 px-[9%] pb-[10%] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <p className="text-[1.3em] font-bold leading-[0.95] tracking-tight">
            PARSONS
            <br />
            MAGAZINE
          </p>
          <p className="mt-[0.8em] text-[0.6em] leading-relaxed text-white/50">
            {artists.map((a) => a.name).join(" · ")}
          </p>
        </div>
      );
  }
};

const roundButton =
  "grid h-10 w-10 place-items-center rounded-full border border-white/30 text-white transition hover:border-white hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-30";

const MagazineBook = () => {
  // `to` is how many leaves are turned (0 = closed on the cover). `from` is
  // where we came from, used to stagger multi-page turns.
  const [{ from, to: turned }, setTurn] = useState({ from: 0, to: 0 });
  const [peek, setPeek] = useState(false);

  const goTo = useCallback((target: number) => {
    setTurn((s) => {
      const to = clampTurn(target);
      return to === s.to ? s : { from: s.to, to };
    });
  }, []);
  const turnBy = useCallback((delta: number) => {
    setTurn((s) => {
      const to = clampTurn(s.to + delta);
      return to === s.to ? s : { from: s.to, to };
    });
  }, []);

  // The cover loads first. The first spreads follow, then the rest once the
  // browser is idle, so the pages fanning out on hover show their photos.
  const [loadedThrough, setLoadedThrough] = useState(2);
  useEffect(() => {
    setLoadedThrough((n) => Math.max(n, turned + 2));
  }, [turned]);
  useEffect(() => {
    const loadAll = () => setLoadedThrough(LEAF_COUNT);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(loadAll, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(loadAll, 1200);
    return () => clearTimeout(id);
  }, []);

  // Keyboard: ← → turn pages, Esc / Home closes, End goes to the back.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }
      switch (event.key) {
        case "ArrowRight":
          turnBy(1);
          break;
        case "ArrowLeft":
          turnBy(-1);
          break;
        case "Escape":
        case "Home":
          goTo(0);
          break;
        case "End":
          goTo(LEAF_COUNT);
          break;
        default:
          return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, turnBy]);

  // Trackpad and mouse wheel: one gesture turns one page. A swipe keeps
  // sending events for a moment (momentum), so wait for a short pause before
  // the next gesture counts. Sideways swipes are cancelled so the browser
  // doesn't treat them as back/forward.
  useEffect(() => {
    let total = 0;
    let locked = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return; // pinch-to-zoom
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (sideways) event.preventDefault();

      clearTimeout(timer);
      timer = setTimeout(() => {
        total = 0;
        locked = false;
      }, 200);
      if (locked) return;

      total += sideways ? event.deltaX : event.deltaY;
      if (Math.abs(total) > 40) {
        locked = true;
        turnBy(total > 0 ? 1 : -1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("wheel", onWheel);
    };
  }, [turnBy]);

  // Touch (and mouse drag) swipes. A swipe shouldn't also count as a click.
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const onPointerDown = (event: React.PointerEvent) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
    swiped.current = false;
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      turnBy(dx < 0 ? 1 : -1);
    }
  };

  // Click the right page to go forward, the left page to go back.
  const onClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (turned === 0) return goTo(1);
    if (turned === LEAF_COUNT) return goTo(0);
    const rect = event.currentTarget.getBoundingClientRect();
    turnBy(event.clientX >= rect.left + rect.width / 2 ? 1 : -1);
  };

  const onStageKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (turned === LEAF_COUNT) goTo(0);
      else turnBy(1);
    }
  };

  const isClosed = turned === 0;
  const atBack = turned === LEAF_COUNT;
  const visiblePages = isClosed
    ? [0]
    : atBack
    ? [PAGES.length - 1]
    : [turned * 2 - 1, turned * 2];

  // Keep the visible part centred: the cover when closed, the spine when open,
  // the back cover at the end.
  const shift = isClosed ? (peek ? 14 : 10) : atBack ? 100 : 50;

  const status = isClosed
    ? "Cover"
    : atBack
    ? "Back cover"
    : `Pages ${turned * 2 - 1}–${turned * 2} of ${INNER_PAGE_COUNT}`;

  return (
    <div className="flex w-full flex-col items-center">
      <div
        role="group"
        aria-roledescription="magazine"
        aria-label="Parsons Magazine. Use the arrow keys or the buttons below to turn pages."
        tabIndex={0}
        className="book-stage w-full cursor-pointer select-none rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        onClick={onClick}
        onKeyDown={onStageKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setPeek(true);
        }}
        onPointerLeave={() => setPeek(false)}
      >
        <div
          className="book"
          style={{
            transform: `translateX(${shift}%) scale(${
              isClosed ? "var(--closed-scale)" : 1
            })`,
          }}
        >
          {Array.from({ length: LEAF_COUNT }, (_, i) => {
            const front = PAGES[i * 2];
            const back = PAGES[i * 2 + 1];
            if (!front || !back) return null;
            return (
              <div
                key={i}
                className="book-leaf"
                style={{
                  transform: `rotateY(${leafAngle(i, turned, peek)}deg)`,
                  transitionDelay: `${leafDelay(i, from, turned)}ms`,
                }}
              >
                {[front, back].map((page, side) => {
                  const index = i * 2 + side;
                  const visible = visiblePages.includes(index);
                  return (
                    <div
                      key={side}
                      aria-hidden={!visible}
                      className={`book-face ${
                        side === 0 ? "book-face--front" : "book-face--back"
                      }`}
                    >
                      <PageContent
                        page={page}
                        index={index}
                        visible={visible}
                        load={spreadFor(index) <= loadedThrough}
                        onJump={(target) => goTo(spreadFor(target))}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-4 sm:mt-10">
        <button
          type="button"
          onClick={() => turnBy(-1)}
          disabled={isClosed}
          aria-label="Previous page"
          className={roundButton}
        >
          <ChevronLeftIcon className="h-5 w-5" aria-hidden />
        </button>
        <p
          aria-live="polite"
          className="min-w-[9.5rem] text-center text-sm tabular-nums text-white/80"
        >
          {status}
        </p>
        <button
          type="button"
          onClick={() => (atBack ? goTo(0) : turnBy(1))}
          aria-label={
            isClosed
              ? "Open the magazine"
              : atBack
              ? "Back to the cover"
              : "Next page"
          }
          className={roundButton}
        >
          {atBack ? (
            <ArrowPathIcon className="h-5 w-5" aria-hidden />
          ) : (
            <ChevronRightIcon className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        See every photo
        <ArrowRightIcon className="h-4 w-4" aria-hidden />
      </Link>

      <p className="mt-4 text-xs text-white/40 [@media(pointer:coarse)]:hidden">
        Click a page, scroll, or use ← → to turn pages
      </p>
      <p className="mt-4 hidden text-xs text-white/40 [@media(pointer:coarse)]:block">
        Tap or swipe to turn pages
      </p>
    </div>
  );
};

export default MagazineBook;
