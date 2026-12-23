// Anchor rules shared by the React and the Respawn Anchor (no React here):
// the rail's drawing and which section is being read: one at a time (8 Dec
// 2026; it used to light every section on screen, and the user asked
// "shouldn't it be only one title at a time?").
//
// The rail is drawn from the rows: first from the items alone, so it is the
// same on the server, in React and in Respawn (every row 1.75rem, 28 units at
// the default 16px, and 2 between rows), then from the rows as they are drawn,
// once a long title has wrapped to two lines (a row of 48). Each level indents
// 0.75rem (12 units), and between rows at different levels the line bends with
// a short S-curve, in the middle of the 2 between them. The highlight is the
// same path with a short dash (14) beside the middle of the row being read;
// moving the dash slides it along the curves (15 Dec 2026, John's pick of
// "On this page"'s looks: D's "short access bar"). The bar alone marks the
// row: the dots at the ends are never lit, and the row has no wash at rest
// (John, 15 Dec 2026, images 103 and 107); a row with keyboard focus has the
// accent at 10% under its ring (John, the same day, image 119).

export interface AnchorItem {
  /** "#id" of the section (or any link). */
  href: string;
  /** What the row says. */
  label: string;
  /** 1 for a top-level section, 2 for one inside it, and so on. Defaults to 1. */
  level?: number;
}

/** A row of one line: its 20 line and 4 above and below. A title of two lines makes a row of 48. */
export const ANCHOR_ROW = 28;
/** Between two rows, belonging to neither (as the space between Menu's rows, which is 4): a click that lands there opens nothing (John, 15 Dec 2026: "let's set it to 2px between anchor buttons"). */
export const ANCHOR_GAP = 2;
/** The highlight: a bar this long beside the row being read (3 wide, Anchor.scss), not the row's whole stretch of the rail. */
export const ANCHOR_BAR = 14;
export const ANCHOR_INDENT = 12;
/**
 * Radius of the dots at the rail's two ends: 6 across, as a Timeline event's dot (John, 13 Dec 2026: "Can we make
 * anchor dots the same size as the timeline dots"). It was 2.25 (4.5 across).
 */
export const ANCHOR_CAP = 3;
// The line's x at level 1: one dot radius in, so the end dots sit whole inside
// the rail's box (2026-12-01: at 1.5 they poked 0.75 out, and a scrolling
// parent cut them flat on the left).
const X0 = ANCHOR_CAP;
const BEND = 7; // half the height of an S-curve
const END = 5; // the line stops this far inside the first and last rows

const xAt = (level: number) => X0 + (Math.max(1, level) - 1) * ANCHOR_INDENT;

/** Length of a cubic Bézier, by sampling (deterministic). */
function cubicLength(p0: number[], p1: number[], p2: number[], p3: number[]): number {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 24; i += 1) {
    const t = i / 24; const u = 1 - t;
    const pt = [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
    len += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    prev = pt;
  }
  return len;
}

const round = (n: number) => Math.round(n * 100) / 100;

export interface AnchorRail {
  /** The path, in units (1 unit = 1px at the default text size). */
  d: string;
  width: number;
  height: number;
  /** The whole path's length. */
  length: number;
  /** Each row's stretch along the path: [start, end]. */
  spans: [number, number][];
  /** Where each row's middle falls along the path (the short bar is centred there). */
  mids: number[];
  /** Where the line starts and ends (a dot marks each). */
  caps: [[number, number], [number, number]];
}

/** Each row's top and height, in units, before any is measured: one line each, 2 apart. */
export const anchorRows = (n: number): [number, number][] => Array.from({ length: n }, (_, i) => [i * (ANCHOR_ROW + ANCHOR_GAP), ANCHOR_ROW]);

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

/** Whether two sets of rows differ by more than half a unit anywhere. */
export const anchorRowsDiffer = (a: [number, number][] | null | undefined, b: [number, number][]): boolean =>
  !a || a.length !== b.length || a.some((row, i) => Math.abs(row[0] - b[i][0]) > 0.5 || Math.abs(row[1] - b[i][1]) > 0.5);

/** The rail for rows at these levels: one line each and 2 apart, or as measured (`rows`, [top, height] each). */
export function anchorRail(levels: number[], rows?: [number, number][] | null): AnchorRail {
  const n = levels.length;
  if (!n) return { d: '', width: 0, height: 0, length: 0, spans: [], mids: [], caps: [[0, 0], [0, 0]] };
  const at = rows && rows.length === n ? rows : anchorRows(n);
  const x = levels.map(xAt);
  const parts: string[] = [];
  const spans: [number, number][] = [];
  const mids: number[] = [];
  let length = 0;
  let y = at[0][0] + END;
  parts.push(`M${round(x[0])} ${round(y)}`);
  for (let i = 0; i < n; i += 1) {
    const [top, tall] = at[i];
    // Where this row hands over to the next: the middle of the gap between them.
    const bottom = i < n - 1 ? round((top + tall + at[i + 1][0]) / 2) : top + tall;
    const bendsBelow = i < n - 1 && x[i + 1] !== x[i];
    const straightEnd = i === n - 1 ? bottom - END : bendsBelow ? bottom - BEND : bottom;
    const start = length;
    mids.push(round(start + (top + tall / 2 - y)));
    length += straightEnd - y;
    parts.push(`L${round(x[i])} ${round(straightEnd)}`);
    spans.push([round(start), round(length)]);
    y = straightEnd;
    if (bendsBelow) {
      const p0 = [x[i], bottom - BEND]; const p1 = [x[i], bottom]; const p2 = [x[i + 1], bottom]; const p3 = [x[i + 1], bottom + BEND];
      parts.push(`C${round(x[i])} ${bottom} ${round(x[i + 1])} ${bottom} ${round(x[i + 1])} ${round(bottom + BEND)}`);
      length += cubicLength(p0, p1, p2, p3);
      y = bottom + BEND;
    }
  }
  const height = round(at[n - 1][0] + at[n - 1][1]);
  const width = Math.max(...x) + X0;
  const caps: [[number, number], [number, number]] = [[round(x[0]), round(at[0][0] + END)], [round(x[n - 1]), round(height - END)]];
  return { d: parts.join(''), width: round(width), height, length: round(length), spans, mids, caps };
}

/**
 * The dash that lights row `from`: a bar ANCHOR_BAR long centred beside the row (stroke-dasharray and
 * stroke-dashoffset). Given `to` as well, it covers the rail from row `from` to row `to` instead.
 */
export function anchorDash(rail: AnchorRail, from: number, to: number = from): { dasharray: string; dashoffset: number } {
  const a = rail.spans[from]; const b = rail.spans[Math.max(from, to)];
  if (!a || !b) return { dasharray: `0 ${rail.length + 1}`, dashoffset: 0 };
  if (to === from) return { dasharray: `${ANCHOR_BAR} ${round(rail.length + 1)}`, dashoffset: -round(rail.mids[from] - ANCHOR_BAR / 2) };
  return { dasharray: `${round(b[1] - a[0])} ${round(rail.length + 1)}`, dashoffset: -a[0] };
}

/** The id an "#id" href points at, or null for other links. */
export const anchorTarget = (href: string): string | null => (href.startsWith('#') && href.length > 1 ? decodeURIComponent(href.slice(1)) : null);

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
 * header (6 Dec 2026). So once the scrolling stops, look where the section is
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
