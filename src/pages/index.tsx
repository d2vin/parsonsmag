import { type NextPage } from "next";
import Head from "next/head";
import React, { useCallback, useEffect, useRef, useState } from "react";

import Carousel, { type CarouselHandle } from "~/components/carousel";
import Navbar from "~/components/navbar";
import { artists } from "~/data/artists";
import { scrollBehavior } from "~/utils/motion";

const Home: NextPage = () => {
  const mainRef = useRef<HTMLElement>(null);
  const carousels = useRef<(CarouselHandle | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const [headerHeight, setHeaderHeight] = useState<number>();

  const scrollToSection = useCallback((index: number, smooth = true) => {
    const main = mainRef.current;
    const clamped = Math.max(0, Math.min(artists.length - 1, index));
    const section = main?.querySelectorAll(":scope > section")[clamped];
    if (!main || !(section instanceof HTMLElement)) return;
    main.scrollTo({
      top: section.offsetTop,
      behavior: smooth ? scrollBehavior() : "auto",
    });
  }, []);

  // Each artist fills the screen, so the one showing is scroll position ÷ height.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const index = Math.round(main.scrollTop / main.clientHeight);
        activeRef.current = index;
        setActiveIndex(index);
      });
    };
    // The browser may already have jumped to a /#artist link before this ran.
    onScroll();
    main.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      main.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Links like /#nico-daniels open on that artist.
  useEffect(() => {
    const jumpToHash = () => {
      const index = artists.findIndex(
        (a) => a.slug === window.location.hash.slice(1)
      );
      if (index >= 0) scrollToSection(index, false);
    };
    jumpToHash();
    window.addEventListener("hashchange", jumpToHash);
    return () => window.removeEventListener("hashchange", jumpToHash);
  }, [scrollToSection]);

  // ← → flip through the current artist's photos; ↑ ↓ (and Page Up/Down,
  // Space, Home, End) move between artists.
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
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      const onControl = Boolean(target.closest("button, a"));
      const active = activeRef.current;

      switch (event.key) {
        case "ArrowRight":
          carousels.current[active]?.next();
          break;
        case "ArrowLeft":
          carousels.current[active]?.prev();
          break;
        case "ArrowDown":
        case "PageDown":
          scrollToSection(active + 1);
          break;
        case "ArrowUp":
        case "PageUp":
          scrollToSection(active - 1);
          break;
        case " ":
          if (onControl) return; // Space presses buttons and links
          scrollToSection(active + (event.shiftKey ? -1 : 1));
          break;
        case "Home":
          scrollToSection(0);
          break;
        case "End":
          scrollToSection(artists.length - 1);
          break;
        default:
          return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scrollToSection]);

  return (
    <>
      <Head>
        <title>PARSONS MAGAZINE</title>
        <meta
          name="description"
          content="Parsons Magazine: photography by Zach Cooke, Nico Daniels, Kimani Worghs and PixelMouth."
        />
      </Head>

      <div className="app-height overflow-hidden bg-white dark:bg-neutral-900">
        <main
          ref={mainRef}
          className="no-scrollbar relative h-full snap-y snap-mandatory overflow-y-auto overscroll-y-contain"
          style={
            {
              "--header-h": headerHeight ? `${headerHeight}px` : undefined,
            } as React.CSSProperties
          }
        >
          {/* The frosted header floats over the photos as they scroll. Each
              section starts below it, so at rest nothing sits underneath. */}
          <Navbar
            artists={artists}
            activeIndex={activeIndex}
            onSelect={(index) => scrollToSection(index)}
            onHeightChange={setHeaderHeight}
          />

          {artists.map((artist, i) => {
            const isLast = i === artists.length - 1;
            const nextArtist = artists[i + 1];
            return (
              <section
                key={artist.slug}
                id={artist.slug}
                aria-label={artist.name}
                className="below-header flex h-full snap-start snap-always flex-col items-center px-4 pb-4 sm:pb-8"
              >
                <Carousel
                  ref={(handle) => {
                    carousels.current[i] = handle;
                  }}
                  artist={artist}
                  isNear={Math.abs(i - activeIndex) <= 1}
                  onFinish={() => scrollToSection(isLast ? 0 : i + 1)}
                  finishLabel={
                    nextArtist
                      ? `Next: ${nextArtist.name}`
                      : "Back to the start"
                  }
                  finishDirection={isLast ? "up" : "down"}
                />
              </section>
            );
          })}
        </main>
      </div>
    </>
  );
};

export default Home;
