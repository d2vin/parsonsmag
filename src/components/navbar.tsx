import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";

import { type Artist } from "~/data/artists";

type NavbarProps = {
  artists: Artist[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Reports the header's height, so content can start just below it. */
  onHeightChange: (height: number) => void;
};

/** Small label that appears under a dot on hover or keyboard focus. */
const Tip = ({ children }: { children: React.ReactNode }) => (
  <span className="pointer-events-none absolute right-0 top-full z-20 mt-1.5 whitespace-nowrap rounded bg-black px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-white dark:text-black">
    {children}
  </span>
);

const dotWrapper =
  "group relative grid h-7 w-7 place-items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white";
const dot =
  "block h-4 w-4 rounded-full ring-1 ring-inset ring-black/10 transition-transform group-hover:scale-125 group-active:scale-95";

const Navbar = ({
  artists,
  activeIndex,
  onSelect,
  onHeightChange,
}: NavbarProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser; wait for it so the server and
  // client render the same label.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";
  const themeLabel = !mounted
    ? "Toggle dark mode"
    : isDark
    ? "Light mode"
    : "Dark mode";

  // Keep the current artist's tab in view when the tab row scrolls (phones).
  const tabsRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  useEffect(() => {
    const row = tabsRef.current;
    const tab = tabRefs.current[activeIndex];
    if (!row || !tab) return;
    const left = tab.offsetLeft - 8;
    const right = tab.offsetLeft + tab.offsetWidth + 8;
    if (left < row.scrollLeft) {
      row.scrollTo({ left, behavior: "smooth" });
    } else if (right > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: right - row.clientWidth, behavior: "smooth" });
    }
  }, [activeIndex]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new ResizeObserver(() =>
      onHeightChange(wrapper.offsetHeight)
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [onHeightChange]);

  return (
    // A zero-height sticky layer at the top of the scrolling area: photos
    // slide underneath the frosted card, and scrolling over it still scrolls.
    <header className="pointer-events-none sticky top-0 z-10 h-0">
      <div ref={wrapperRef} className="relative px-4 pt-4 sm:pt-6 lg:pt-10">
        {/* Solid above the card, so photos never peek out over the glass. */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[calc(1rem+1px)] bg-white dark:bg-neutral-900 sm:h-[calc(1.5rem+1px)] lg:h-[calc(2.5rem+1px)]"
        />
        <div className="pointer-events-auto relative mx-auto w-full max-w-md rounded-lg px-3 pb-2 pt-3 shadow-md ring-1 ring-black/5 dark:shadow-black/50 dark:ring-white/10 sm:px-4 lg:max-w-2xl xl:max-w-3xl">
          <div aria-hidden className="frosted-glass" />
          <h1 className="relative text-right text-base font-bold leading-none sm:text-lg">
            <button
              type="button"
              onClick={() => onSelect(0)}
              className="rounded px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white"
            >
              PARSONS MAGAZINE
            </button>
          </h1>

          <div className="relative mt-2 flex items-center gap-2">
            <nav
              ref={tabsRef}
              aria-label="Artists"
              className="no-scrollbar relative -ml-3 flex min-w-0 flex-1 gap-0.5 overflow-x-auto overscroll-x-contain py-1 pl-3 pr-4 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-16px),transparent)] sm:-ml-4 sm:pl-4"
            >
              {artists.map((artist, i) => {
                const active = i === activeIndex;
                return (
                  <a
                    key={artist.slug}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    href={`#${artist.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelect(i);
                    }}
                    aria-current={active ? "true" : undefined}
                    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white sm:text-xs ${
                      active
                        ? "bg-black text-white dark:bg-white dark:text-black"
                        : "text-neutral-500 hover:bg-neutral-100 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                    }`}
                  >
                    {artist.name}
                  </a>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label={themeLabel}
                className={dotWrapper}
              >
                <span className={`${dot} bg-green-500`} />
                <Tip>{themeLabel}</Tip>
              </button>
              <Link
                href="/book"
                aria-label="Open the book"
                className={dotWrapper}
              >
                <span className={`${dot} bg-yellow-500`} />
                <Tip>Open the book</Tip>
              </Link>
              <button
                type="button"
                onClick={() => onSelect(0)}
                aria-label="Back to the first artist"
                className={dotWrapper}
              >
                <span className={`${dot} bg-red-500`} />
                <Tip>Back to top</Tip>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
