// Where the reader was, across a reload (and Back from another site).
//
// The browser puts the page back where it was by itself, but only after the page
// has drawn once at its top: one frame of the wrong place, a flicker (John, 18 Dec
// 2026: scrolled to the bottom of Bundle Size, reload). So the docs do it
// themselves, before the first frame. The place is kept where the browser keeps
// it: in this tab's history entry (history.state), not in storage. It is gone
// when the tab closes, and nothing outlasts the visit (index.html).

const KEY = 'nurvusScrollY';

/** Turn off the browser's own late restore, and keep the place as the reader scrolls and as the page goes. */
export function keepScroll() {
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  let timer = 0;
  const save = () => {
    window.clearTimeout(timer);
    try { window.history.replaceState({ ...(window.history.state || {}), [KEY]: Math.round(window.scrollY) }, ''); } catch (e) { /* too many calls (Safari): the next one keeps it */ }
  };
  // Once the scrolling stops (not on every frame: Safari limits replaceState), and as the page goes.
  window.addEventListener('scroll', () => { window.clearTimeout(timer); timer = window.setTimeout(save, 200); }, { passive: true });
  window.addEventListener('pagehide', save);
}

/** The place this history entry was left at, or 0 for a new one. */
function keptScroll() {
  const y = window.history.state && window.history.state[KEY];
  return typeof y === 'number' && y > 0 ? y : 0;
}

/**
 * The first page after a reload: back where the reader was, before it is drawn.
 * The text fonts arrive a moment later and re-wrap the text, which moves the
 * place a little; Chrome holds it on its own (scroll anchoring), Safari does not.
 * So once the fonts are in, the place is set again, unless the reader has
 * scrolled by then.
 */
export function restoreScroll() {
  const y = keptScroll();
  window.scrollTo(0, y);
  if (!y || !document.fonts) return;
  let moved = false;
  const mine = () => { moved = true; };
  const kinds = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  kinds.forEach((k) => window.addEventListener(k, mine, { once: true, passive: true }));
  document.fonts.ready.then(() => {
    kinds.forEach((k) => window.removeEventListener(k, mine));
    if (!moved && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  });
}
