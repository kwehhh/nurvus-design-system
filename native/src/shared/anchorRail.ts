// COPIED by native/build.mjs from NURVUS's src/anchorRail.ts, as it is. Do not edit: change src/anchorRail.ts, then `npm run copy` in native/.
// Anchor's rail, as numbers only (no browser here): the path beside the rows, the short bar's dash, the rows before any
// is measured. The React and the Respawn Anchor draw it (src/anchor.ts adds what reads the page: which section is in
// view, the scroll to one), and @nurvus/native's Anchor draws the same rail from its own rows (native/build.mjs copies
// this file).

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
