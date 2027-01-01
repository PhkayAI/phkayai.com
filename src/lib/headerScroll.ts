export const HEADER_SCROLL_OFFSET = 120;
export const HEADER_SCROLL_HYSTERESIS = 24;

/** Shared scrolled state for the promo bar and the morphing navbar. */
export function nextHeaderScrolledState(previous: boolean, scrollY: number): boolean {
  const y = Math.max(0, scrollY);
  if (!previous && y > HEADER_SCROLL_OFFSET) return true;
  if (previous && y < Math.max(0, HEADER_SCROLL_OFFSET - HEADER_SCROLL_HYSTERESIS)) return false;
  return previous;
}
