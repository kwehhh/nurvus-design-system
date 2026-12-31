// Anchor rules shared by the React and the Respawn Anchor (no React here):
// the rail's drawing and which section is being read: one at a time, as
// lighting every section on screen does not say which one is being read.
//
// The rail is drawn from the rows: first from the items alone, so it is the
// same on the server, in React and in Respawn (every row 1.75rem, 28 units at
// the default 16px, and 2 between rows), then from the rows as they are drawn,
// once a long title has wrapped to two lines (a row of 48). Each level indents
// 0.75rem (12 units), and between rows at different levels the line bends with
// a short S-curve, in the middle of the 2 between them. The highlight is the
// same path with a short dash (14) beside the middle of the row being read;
// moving the dash slides it along the curves. The short accent bar alone marks
// the row: the dots at the ends are never lit, and the row has no wash at rest;
// a row with keyboard focus has the accent at 10% under its ring.

import { type AnchorItem, anchorTarget } from './anchorRail';

export type { AnchorItem, AnchorRail } from './anchorRail';
export { ANCHOR_ROW, ANCHOR_GAP, ANCHOR_BAR, ANCHOR_INDENT, ANCHOR_CAP, ANCHOR_DOT, anchorRows, anchorRowsDiffer, anchorRail, anchorDash, anchorAlong, anchorAtEnd, anchorFill, anchorDot, anchorCounts, anchorTarget } from './anchorRail';

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Each row of a drawn list (`.anchor-list`) as [top, height] in units (1 unit = 1px at the default 16px text), from
 * the list's top: what the rail is drawn from once a long title has wrapped. Null while the list is not drawn (hidden).
 */
export function anchorMeasure(list: Element): [number, number][] | null {
  const box = list.getBoundingClientRect();
  if (!box.height) return null;
  const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const top = box.top;
  return Array.from(list.children).map((li) => {
    const r = li.getBoundingClientRect();
    return [round(((r.top - top) * 16) / root), round((r.height * 16) / root)];
  });
}

/**
 * Which row is being read: the last section whose top has passed `offset`
 * pixels below the top of the scroll area (the first one before any has), and
 * the last one once the area is scrolled to its end.
 */
export function anchorActive(items: AnchorItem[], offset: number, scrollRoot?: Element | null): number {
  const ids = items.map((item) => anchorTarget(item.href));
  const top = scrollRoot ? scrollRoot.getBoundingClientRect().top : 0;
  const atEnd = scrollRoot
    ? scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 2
    : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  let active = 0;
  ids.forEach((id, i) => {
    const el = id ? document.getElementById(id) : null;
    if (el && el.getBoundingClientRect().top - top <= offset) active = i;
  });
  if (atEnd) {
    for (let i = ids.length - 1; i >= 0; i -= 1) if (ids[i] && document.getElementById(ids[i] as string)) return i;
  }
  return active;
}

/**
 * How much of section `at` has gone by, 0 to 1: from its heading reaching `offset` to the next section's heading
 * reaching it. 0 for the last section, for one not reached yet and at the end of the scroll area (the last row is
 * lit there, whole).
 */
export function anchorPart(items: AnchorItem[], at: number, offset: number, scrollRoot?: Element | null): number {
  const el = (i: number) => { const id = items[i] ? anchorTarget(items[i].href) : null; return id ? document.getElementById(id) : null; };
  const here = el(at); const next = el(at + 1);
  if (!here || !next) return 0;
  const top = scrollRoot ? scrollRoot.getBoundingClientRect().top : 0;
  const a = here.getBoundingClientRect().top - top; const b = next.getBoundingClientRect().top - top;
  if (b <= a || a > offset) return 0;
  return Math.min(1, Math.max(0, Math.round(((offset - a) / (b - a)) * 200) / 200));
}

/**
 * The scrolling's two ends, for the rail's two dots: [lead, tail], each 0 to 1. lead: from the very start of the
 * scroll area (0) to the first section's heading reaching `offset` (1). tail: from the last section's heading
 * reaching `offset` (0) to the end of the scroll area (1). A scroll area with nothing to scroll has no ends to
 * follow: [1, 0], the marker beside its row.
 *
 * A short last section cannot reach `offset`: the scroll area ends first. From the section being read, when the next
 * heading cannot be reached, tail is how much of the scrolling that is left has gone by, so the marker goes on to the
 * rail's last dot in one move and stops once, at the end (not beside the last row, and then again at the dot).
 * `held`: the picked row kept lit, if any.
 */
export function anchorEnds(items: AnchorItem[], offset: number, scrollRoot?: Element | null, held: number = -1): [number, number] {
  const el = (i: number) => { const id = items[i] ? anchorTarget(items[i].href) : null; return id ? document.getElementById(id) : null; };
  const top = scrollRoot ? scrollRoot.getBoundingClientRect().top : 0;
  const at = scrollRoot ? scrollRoot.scrollTop : window.scrollY;
  const max = scrollRoot ? scrollRoot.scrollHeight - scrollRoot.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 2) return [1, 0];
  const left = Math.max(0, max - at);
  const step = (v: number) => Math.min(1, Math.max(0, Math.round(v * 200) / 200));
  const first = el(0); const last = el(items.length - 1);
  const toGo = first ? first.getBoundingClientRect().top - top - offset : 0;
  const lead = toGo <= 0 ? 1 : at <= 0 ? 0 : step(at / (at + toGo));
  const past = last ? offset - (last.getBoundingClientRect().top - top) : 0;
  let tail = left <= 2 ? 1 : past <= 0 ? 0 : step(past / (past + left));
  // Not while a row before the last is held lit (a picked row): the marker stops at that row.
  if (left > 2 && past <= 0 && (held < 0 || held === items.length - 1)) {
    let k = -1;
    for (let i = 0; i < items.length; i += 1) { const e = el(i); if (e && e.getBoundingClientRect().top - top <= offset) k = i; }
    const here = k >= 0 ? el(k) : null; const next = k >= 0 ? el(k + 1) : null;
    if (here && next && next.getBoundingClientRect().top - top - offset > left + 2) {
      const gone = offset - (here.getBoundingClientRect().top - top);
      // Never a whole 1 before the end itself: 1 is the end reached (anchorAlong tells the two apart by it).
      tail = Math.min(0.999, Math.max(0.001, Math.round((gone / (gone + left)) * 1000) / 1000));
    }
  }
  return [lead, tail];
}

/**
 * Where the reading is, as a row and a part of the way on to the next (2.25: a quarter through the third section),
 * from the scrolling alone: what the fill and the dot follow. While a picked row is held lit (`held`, with `from`,
 * where the reading was when it was picked) the page is still scrolling to it: the dot keeps pace with that scroll
 * and stops at the picked row, never past it (the end of the page can come first).
 */
export function anchorWhere(items: AnchorItem[], offset: number, scrollRoot?: Element | null, held: number = -1, from: number = 0): number {
  const at = anchorActive(items, offset, scrollRoot);
  const where = at + anchorPart(items, at, offset, scrollRoot);
  if (held < 0) return where;
  return from <= held ? Math.min(where, held) : Math.max(where, held);
}

export interface AnchorPin {
  /** Keep row `i` lit (a row was just picked). */
  set(i: number): void;
  /** The row kept lit, or -1. */
  get(): number;
  /** Stop listening. */
  stop(): void;
}

/**
 * A picked row stays lit while the page scrolls there, and after: a short
 * section near the end can't reach the top, so following the scroll would
 * light another one. It lets go (and calls `onFree`) when the person scrolls
 * themselves: a wheel or a touch at any time, or any scroll once the scroll
 * to the section has stopped (150 ms without one; corrections included).
 */
export function anchorPin(onFree: () => void): AnchorPin {
  let at = -1; let settled = false; let quiet = 0;
  const PERSON = ['wheel', 'touchstart'];
  const free = () => { if (at < 0) return; at = -1; clearTimeout(quiet); onFree(); };
  const rest = () => { clearTimeout(quiet); quiet = window.setTimeout(() => { settled = true; }, 150); };
  const scrolled = () => { if (at < 0) return; if (settled) free(); else rest(); };
  window.addEventListener('scroll', scrolled, { capture: true, passive: true });
  PERSON.forEach((e) => window.addEventListener(e, free, { capture: true, passive: true }));
  return {
    set(i: number) { at = i; settled = false; rest(); },
    get: () => at,
    stop() { clearTimeout(quiet); window.removeEventListener('scroll', scrolled, true); PERSON.forEach((e) => window.removeEventListener(e, free, true)); },
  };
}

/** Scrolls a section into view (smoothly unless people asked for less motion) and moves focus to it. */
export function anchorGo(href: string, updateHash: boolean): boolean {
  const id = anchorTarget(href);
  const target = id ? document.getElementById(id) : null;
  if (!target) return false;
  const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  anchorSettle(target, still);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (updateHash && typeof history !== 'undefined') history.replaceState(null, '', href);
  return true;
}

/** The element that scrolls to show `el`: its nearest ancestor that scrolls, else the page. */
function scrollerOf(el: HTMLElement): HTMLElement {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const y = getComputedStyle(n).overflowY;
    if ((y === 'auto' || y === 'scroll') && n.scrollHeight > n.clientHeight) return n;
  }
  return (document.scrollingElement || document.documentElement) as HTMLElement;
}

/**
 * A smooth scroll keeps the place it set out for, but what is above the
 * section can change height on the way: a code editor that measures its lines
 * only once it is scrolled past, a picture that arrives. On the docs' Button
 * page a first click on Props stopped 90 pixels late, its heading under the
 * header. So once the scrolling stops, look where the section is
 * and, if it is not at the top (less its scroll-margin), go the rest of the
 * way: at most twice, never fighting a person who scrolls, clicks or types
 * meanwhile, and done within 3 seconds.
 */
export function anchorSettle(target: HTMLElement, still: boolean): void {
  if (typeof document === 'undefined') return;
  const scroller = scrollerOf(target);
  const page = scroller === document.scrollingElement || scroller === document.documentElement;
  const off = () => {
    const top = page ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop;
    const want = top + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0);
    const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
    const gap = target.getBoundingClientRect().top - want;
    return gap > 0 && atEnd ? 0 : gap;
  };
  let tries = 0; let quiet = 0;
  const until = Date.now() + 3000;
  const PERSON = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const stop = () => {
    clearTimeout(quiet);
    document.removeEventListener('scroll', moved, true);
    PERSON.forEach((e) => window.removeEventListener(e, stop, true));
  };
  const check = () => {
    if (Date.now() > until) { stop(); return; }
    if (Math.abs(off()) <= 1 || tries >= 2) { stop(); return; }
    tries += 1;
    target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    quiet = window.setTimeout(check, 150);
  };
  // Scrolling has stopped when no scroll event has come for 150 ms.
  function moved() { clearTimeout(quiet); quiet = window.setTimeout(check, 150); }
  document.addEventListener('scroll', moved, { capture: true, passive: true });
  PERSON.forEach((e) => window.addEventListener(e, stop, { capture: true, passive: true }));
  quiet = window.setTimeout(check, 150);
}

/**
 * The dot's glow (marker="dot"): when the dot comes to rest somewhere new, it glows once, in and out in ANCHOR_GLOW_MS,
 * so the eye is told where the reading landed after a scroll or a picked row. `at(along, ready)` is called with
 * every position; `glow` runs once the position has held still for ANCHOR_REST_MS and is not where it last rested.
 * Where it first comes to rest is where it starts: no glow on arrival. Not ready (the rail not yet measured, or no
 * dot): nothing.
 */
export const ANCHOR_REST_MS = 150;
export const ANCHOR_GLOW_MS = 500;
export interface AnchorRest { at: (along: number, ready: boolean) => void; again: () => void; stop: () => void }
export function anchorRest(glow: () => void): AnchorRest {
  let last: number | null = null; let wait = 0;
  return {
    at(along: number, ready: boolean) {
      clearTimeout(wait);
      if (!ready) return;
      // Where it first comes to rest is where it starts (the rail is measured and the page placed in a few steps).
      if (last === null) { wait = window.setTimeout(() => { last = along; }, ANCHOR_REST_MS); return; }
      wait = window.setTimeout(() => { if (Math.abs(along - (last as number)) > 0.5) { last = along; glow(); } }, ANCHOR_REST_MS);
    },
    /** Start over (the list is another one: a new page): where it next comes to rest is where it starts. */
    again() { clearTimeout(wait); last = null; },
    stop() { clearTimeout(wait); },
  };
}
