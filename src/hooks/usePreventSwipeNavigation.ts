import { useEffect } from "react";

/**
 * Can `el`, or something it sits inside, still scroll sideways in the
 * direction of `deltaX`? If so, that element should get the gesture.
 */
const canScrollSideways = (el: Element | null, deltaX: number): boolean => {
  for (
    let node = el;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (!(node instanceof HTMLElement)) continue;
    const { overflowX } = getComputedStyle(node);
    if (overflowX !== "auto" && overflowX !== "scroll") continue;

    const max = node.scrollWidth - node.clientWidth;
    if (max <= 0) continue;
    if (deltaX < 0 && node.scrollLeft > 0) return true;
    if (deltaX > 0 && node.scrollLeft < max - 1) return true;
  }
  return false;
};

/**
 * Two-finger sideways swipes on a trackpad make browsers go back or forward
 * in history when nothing on the page uses them up. That's easy to trigger by
 * accident while flicking through photos, especially at the first or last one.
 *
 * CSS (`overscroll-behavior-x: none` in globals.css) handles Chrome and
 * Firefox. Safari ignores it for history swipes, but it does skip the swipe
 * when the page cancels the wheel events, so we also cancel any sideways
 * wheel gesture that no element can use. Carousels still scroll normally:
 * we only step in once they've hit their first or last photo.
 */
export const usePreventSwipeNavigation = () => {
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return; // pinch-to-zoom
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      if (canScrollSideways(event.target as Element | null, event.deltaX))
        return;
      event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);
};
