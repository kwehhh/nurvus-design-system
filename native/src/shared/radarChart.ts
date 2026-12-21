// COPIED by native/build.mjs from NURVUS's src/radarChart.ts, as it is. Do not edit: change src/radarChart.ts, then `npm run copy` in native/.
// RadarChart's rules, shared by the React and the Respawn RadarChart and by @nurvus/native's (no React and no imports
// here: native/build.mjs copies this file as it is into native/src/shared/): the axes and the rings, the shape, where
// each dot and label sits and which way its words run, which point is the highest, the words for each, and the sizes
// every version draws it at.
//
// From the skills radar on John's site, johnyagiz.dev (John, 20 Dec 2026: "lets add the radar chart to NURVUS"). The
// site's geometry, kept: the first axis straight up and the rest clockwise, evenly round; four rings at a quarter, a half,
// three quarters and the whole; each label at 118% of the outer ring's radius, read away from the middle (to the right
// of a point on the right, above a point at the top); dots 7 across, the highest point's 12 with a glow, and its label
// bold with a star. NURVUS's own: one series, so the shape in chart-1 over chart-area at 28%; the rings and the axes
// in the text colour, faint; the dots in the text colour and the highest in warning; the labels in muted text, never a
// chart colour; and the labels at the caption size whatever the chart's size, so they stay readable on a phone
// (the site's are drawn in its picture, 11 at 440 wide, and shrink with it).
//
// The rings as big as the labels let them be (option C, 20 Dec 2026): the room kept beside the rings is worked out from
// how wide each label's words are (Inter's own widths, below), not a fixed 96, so a chart with short labels, or with none
// at the sides, gets bigger rings. Every label stays on one line while the rings can still take half the chart's width;
// past that, the labels wrap at their spaces, the rings as big as the longest word beside them allows; and the rings
// never take less than a fifth of it (then a word longer than its room breaks, and nothing is cut off). On a small
// chart the slanted labels move out, up in the top half and down in the bottom, clear of the label level with the
// middle beside them (as many lines as it may wrap to); the label straight above (or below) the middle moves out past
// them; and the chart grows by as much, so no two labels come closer than RADAR_CHART.gap and none runs out of the chart.
//
// The floor was a quarter until 20 Dec 2026 (C2): on a 320 phone (John's card, the chart 222 wide) a quarter broke
// "Performance" in two and pushed "CSS & Motion", on two lines, 0.4 into "Accessibility". A fifth keeps every word
// whole there (the rings 40 across, not 47) and the slanted labels now make room; under a fifth a word breaks, its
// extra line counted, so the labels still keep apart.

/** One axis: its name, and its value (0 to `max`). */
export interface RadarChartDatum {
  /** The axis's name, at its end ("Accessibility"). */
  label: string;
  /** How far out its point is, from 0 in the middle to `max` on the outer ring. */
  value: number;
  /** A stable key when two names could be the same (the label if you leave it out). */
  key?: string;
}

/** Which point stands out: 'max', the highest (each, when two or more share it); 'none', none. */
export type RadarChartHighlight = 'max' | 'none';

/**
 * The sizes every version draws it at, in pixels unless said (the web writes them as CSS variables and SVG
 * attributes, @nurvus/native draws with them as they are), 20 Dec 2026.
 */
export const RADAR_CHART = {
  /** How wide it grows (it shrinks to fit a narrower column): the site's is 455 at its widest. */
  size: 480,
  /** The rings' square never takes less than this share of the chart's width, whatever its labels (a word may break). */
  least: 0.2,
  /** Every label on one line while the rings' square can still take this share of the width; under it, labels wrap at their spaces. */
  half: 0.5,
  /** A label's room, a little over its words' measured width (2%), so a browser's rounding never wraps it. */
  fit: 1.02,
  /** The least space between two labels: the one straight above (below) the middle and the slanted ones beside it, a slanted one and the one level with the middle. */
  gap: 4,
  /** Where the labels sit: 118% of the outer ring's radius (the site's). */
  reach: 1.18,
  /** The outer ring's radius in the SVG's own units: the picture is 236 across, the labels' circle at its edge. */
  radius: 100,
  /** How many rings, the outer one included (the site's: a quarter, a half, three quarters, the whole). */
  rings: 4,
  /** What the outer ring stands for, unless `max` says (scores out of 100). */
  max: 100,
  /** A point's dot, across (the site's r 3.5). */
  dot: 7,
  /** The highest point's dot, across (the site's r 6), and its glow's blur (the site's drop-shadow, 8). */
  peak: 12,
  glow: 8,
  /** The shape's line, whatever the chart's size. */
  stroke: 2.5,
  /** How strong each is: the rings and the axes (the text colour, faint) and the shape's fill (chart-area). */
  ringOpacity: 0.12,
  axisOpacity: 0.16,
  fillOpacity: 0.28,
} as const;

/**
 * Inter's advance widths at the caption size (its text optical size), in thousandths of an em, for the printable ASCII
 * characters from the space to "~": regular (400) and semibold (600, the highest point's label). Measured in the docs'
 * Inter Variable at 14px, 20 Dec 2026; a label's estimate is within 1% of the browser's (a little over: kerning only
 * takes away).
 */
const INTER_400 = [
  281, 288, 466, 633, 642, 982, 644, 300, 365, 365, 645, 662, 288, 460, 288, 360, 631, 407, 610,
  618, 646, 593, 620, 584, 619, 620, 288, 302, 662, 662, 662, 511, 966, 704, 654, 730, 722, 601,
  590, 746, 743, 269, 571, 672, 565, 903, 753, 765, 639, 765, 644, 642, 646, 744, 704, 1009, 682,
  679, 629, 365, 314, 365, 471, 458, 323, 562, 612, 571, 612, 583, 333, 613, 591, 242, 242, 549,
  242, 876, 591, 600, 612, 612, 392, 528, 328, 591, 563, 818, 546, 563, 552, 426, 333, 426, 662,
];
const INTER_600 = [
  252, 321, 523, 644, 650, 1004, 663, 326, 373, 373, 664, 673, 319, 465, 319, 379, 660, 423, 623,
  636, 666, 612, 640, 595, 640, 640, 319, 329, 673, 673, 673, 543, 999, 742, 659, 737, 722, 605,
  588, 749, 746, 277, 580, 703, 565, 922, 759, 769, 645, 773, 652, 650, 660, 736, 742, 1042, 720,
  714, 652, 373, 333, 373, 482, 472, 351, 574, 624, 583, 624, 591, 350, 626, 612, 262, 262, 570,
  262, 900, 612, 609, 624, 624, 407, 549, 347, 612, 588, 839, 569, 589, 566, 455, 359, 455, 673,
];

/**
 * How wide words are at the caption size, in ems, a little over (RADAR_CHART.fit): Inter's widths for plain letters
 * (an accented one as its letter), the star's, a full em for Chinese, Japanese and Korean, and 0.7 for anything else.
 */
export function radarChartTextWidth(words: string, bold = false): number {
  const table = bold ? INTER_600 : INTER_400;
  const plain = typeof words.normalize === 'function' ? words.normalize('NFD') : words;
  let sum = 0;
  for (const ch of plain) {
    const c = ch.codePointAt(0) ?? 0;
    // An accent: drawn over the letter before it, no width of its own.
    if (c >= 0x300 && c < 0x370) continue;
    sum += c >= 32 && c < 127 ? table[c - 32] : ch === '\u2605' ? 1024 : c >= 0x2e80 ? 1000 : 700;
  }
  return fine((sum / 1000) * RADAR_CHART.fit);
}

/** The most lines words wrap to at the caption size: each line as wide as the longest word, filled in turn. */
function radarChartLines(words: string, bold: boolean): number {
  const list = words.split(/\s+/).filter(Boolean).map((w) => radarChartTextWidth(w, bold));
  const most = Math.max(0, ...list);
  const space = radarChartTextWidth(' ', bold);
  let lines = 1;
  let at = -1;
  list.forEach((w) => {
    if (at < 0) at = w;
    else if (at + space + w <= most + 0.0001) at += space + w;
    else { lines += 1; at = w; }
  });
  return lines;
}

/** Under this (a share of the outer ring's radius), a label counts as straight above or below, or level, with the middle. */
const SQUARE = 0.02;
const round = (v: number) => Math.round(v * 100) / 100;
const fine = (v: number) => Math.round(v * 10000) / 10000;

/** One point as every version draws it. */
export interface RadarChartPoint {
  key: string;
  label: string;
  value: number;
  /** Its value, as `format` writes it ("90"), for the table. */
  text: string;
  /** What a screen reader reads for it: "React: 90", and `highestLabel` (", the highest") after a highlighted one's. */
  say: string;
  /** Where its axis ends, on the outer ring, from the middle: x right, y down, the outer ring's radius 1. */
  axisX: number;
  axisY: number;
  /** Where its point is: the axis's end times its share of `max` (0 to 1). */
  x: number;
  y: number;
  /** Which way its label runs from where it is pinned: to the right (start), centred (middle), to the left (end). */
  align: 'start' | 'middle' | 'end';
  /** And up or down: above it, centred on it (level), or below it. */
  place: 'above' | 'level' | 'below';
  /** Where its label is pinned, from the middle, the outer ring's radius 1 (118% of it out along its axis). */
  labelX: number;
  labelY: number;
  /** True for the highest point while `highlight` is 'max': its dot bigger, in warning, with a glow; its label bold with a star. */
  peak: boolean;
  /** How wide its label is on one line, and its longest word, in ems of the caption size (the highest's bold, with its star). */
  width: number;
  word: number;
  /** The most lines its label wraps to (each as wide as its longest word): 1 for one word. */
  lines: number;
}

export interface RadarChartModel {
  points: RadarChartPoint[];
  /** The rings, as shares of the outer one's radius, the outer one last ([0.25, 0.5, 0.75, 1]). */
  rings: number[];
  /** True when the highest point is marked: the table's and the list's words say so. */
  peaked: boolean;
}

export interface RadarChartOptions {
  data: RadarChartDatum[];
  /** The language of the numbers (the reader's own if you leave it out). */
  lang?: string;
  max?: number;
  rings?: number;
  highlight?: RadarChartHighlight;
  format?: (value: number) => string;
  valueLabel?: (value: number) => string;
  /** The words after the highest point's value, for a screen reader, punctuation and all (RADAR_CHART_HIGHEST). */
  highestLabel?: string;
}

/** What a screen reader hears after the highest point's value, unless `highestLabel` says. */
export const RADAR_CHART_HIGHEST = ', the highest';

/** Every point, ring and word of the chart, from the data. */
export function radarChartModel({
  data, lang, max = RADAR_CHART.max, rings = RADAR_CHART.rings, highlight = 'max', format, valueLabel, highestLabel = RADAR_CHART_HIGHEST,
}: RadarChartOptions): RadarChartModel {
  const n = data.length;
  const values = data.map((d) => (Number.isFinite(d.value) ? d.value : 0));
  const largest = Math.max(0, ...values);
  // A `max` of 0 or less draws to the largest value (1 when every value is 0), so nothing divides by zero.
  const top = Number.isFinite(max) && max > 0 ? max : largest || 1;
  const count = Math.min(12, Math.max(1, Math.round(Number.isFinite(rings) ? rings : RADAR_CHART.rings)));
  const write = (v: number) => (format ? format(v) : v.toLocaleString(lang));
  const words = (v: number) => (valueLabel ? valueLabel(v) : write(v));
  const peaked = highlight === 'max' && largest > 0;
  const points = data.map((d, i): RadarChartPoint => {
    // The first axis straight up, the rest clockwise (the site's -90° + 360° / n each).
    const angle = ((-90 + (360 / n) * i) * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const share = Math.min(1, Math.max(0, values[i] / top));
    const peak = peaked && values[i] === largest;
    const text = write(values[i]);
    const shown = peak ? `${d.label} \u2605` : d.label;
    return {
      key: d.key ?? d.label,
      label: d.label,
      value: values[i],
      text,
      say: `${d.label}: ${words(values[i])}${peak ? highestLabel : ''}`,
      axisX: fine(cos),
      axisY: fine(sin),
      x: fine(cos * share),
      y: fine(sin * share),
      align: Math.abs(cos) < SQUARE ? 'middle' : cos > 0 ? 'start' : 'end',
      place: sin < -SQUARE ? 'above' : sin > SQUARE ? 'below' : 'level',
      labelX: fine(cos * RADAR_CHART.reach),
      labelY: fine(sin * RADAR_CHART.reach),
      peak,
      width: radarChartTextWidth(shown, peak),
      word: Math.max(0, ...shown.split(/\s+/).map((w) => radarChartTextWidth(w, peak))),
      lines: radarChartLines(shown, peak),
    };
  });
  return { points, rings: Array.from({ length: count }, (_, k) => (k + 1) / count), peaked };
}

/** The SVG's viewBox: the labels' circle fills it, the outer ring's radius RADAR_CHART.radius ("-118 -118 236 236"). */
export const RADAR_CHART_VIEWBOX = (() => {
  const edge = RADAR_CHART.radius * RADAR_CHART.reach;
  return `${-edge} ${-edge} ${edge * 2} ${edge * 2}`;
})();

/** A length from the middle (the outer ring's radius 1) in the web SVG's own units: an axis's end, a ring's radius. */
export const radarChartUnit = (v: number): number => round(v * RADAR_CHART.radius);

/**
 * Points as an SVG polygon's `points`, each (x, y) from the middle with the outer ring's radius 1: scaled to `radius`
 * and moved to `centre` (the web's SVG: RADAR_CHART.radius about 0; a phone's: pixels about the plot's middle).
 */
export function radarChartPolygon(list: { x: number; y: number }[], radius: number = RADAR_CHART.radius, centre = 0): string {
  return list.map((p) => `${round(centre + p.x * radius)},${round(centre + p.y * radius)}`).join(' ');
}

/**
 * Where a point (x or y from the middle, the outer ring's radius 1) falls across the plot's square, the box the labels'
 * circle fills: 0 at its left (top) edge, `across` at its right (bottom). The web places dots and labels in percent
 * (across 100); a phone in pixels (across the plot's width).
 */
export const radarChartAt = (v: number, across = 100): number => round((across / 2) * (1 + v / RADAR_CHART.reach));

/**
 * How wide the rings' square (the plot) can be in a chart W wide, the labels beside it fitting: a label at the side, its
 * axis's end `c` across (cos, 1 level with the middle), pinned at c times half the square out from the middle, needs
 * c × plot / 2 + its width ≤ W / 2, so plot ≤ W / c − 2 × width / c. The labels above and below the middle (centred on
 * their axis) are not in it: they have the whole width. The square is then:
 *   max(least × W, min(W, each label on one line), min(half × W, each label by its longest word))
 * Each term is W times a number less a length, so the web writes it as CSS (cqw, the figure's width, and em) and a phone
 * works it out from its layout (radarChartPlot): the same sum.
 */
function radarChartTerms(points: RadarChartPoint[]): { per: number; line: number; word: number }[] {
  return points.filter((p) => p.align !== 'middle').map((p) => {
    const c = Math.abs(p.axisX);
    return { per: 1 / c, line: (2 * p.width) / c, word: (2 * p.word) / c };
  });
}

/** The plot's width as CSS, for the web's --radar-chart-plot: in cqw of the figure (a container) and ems of the caption. */
export function radarChartPlotCss(points: RadarChartPoint[]): string {
  const terms = radarChartTerms(points);
  const term = (per: number, less: number) => `calc(${round(per * 100)}cqw - ${round(less)}em)`;
  const line = ['100cqw', ...terms.map((t) => term(t.per, t.line))].join(', ');
  const word = [`${RADAR_CHART.half * 100}cqw`, ...terms.map((t) => term(t.per, t.word))].join(', ');
  return `max(${RADAR_CHART.least * 100}cqw, min(${line}), min(${word}))`;
}

/** The plot's width in a chart `width` wide, `em` the caption's size: radarChartPlotCss's sum, worked out (a phone's). */
export function radarChartPlot(points: RadarChartPoint[], width: number, em: number): number {
  const terms = radarChartTerms(points);
  const term = (per: number, less: number) => round(per * 100) / 100 * width - round(less) * em;
  const line = Math.min(width, ...terms.map((t) => term(t.per, t.line)));
  const word = Math.min(width * RADAR_CHART.half, ...terms.map((t) => term(t.per, t.word)));
  return Math.max(0, width * RADAR_CHART.least, line, word);
}

/**
 * How tall a label is past its pin, toward the chart's edge, in caption lines: `part` of them (1 for a label above or
 * below its pin, 0.5 for each half of one level with the middle, centred on it). Its lines: 1; `more` more when its one
 * line (`width` ems) is wider than its room (half the chart's width, less `across` of the plot's: from its pin to the
 * chart's edge); and 1 more when its longest word (`word` ems) is too, so breaks (only under the rings' least).
 */
export interface RadarChartTall { part: number; more: number; width: number; word: number; across: number }

/**
 * A slanted label moved out, up in the top half (down in the bottom half), clear of the one next to it toward the middle
 * row on its side (`after`: the label level with the middle, or a slanted one, moved out itself when `chained`): its
 * move is max(0, after's move + after's height toward it (`tall`) + RADAR_CHART.gap − share × plot), `share` half the
 * two pins' height apart (in outer-ring radii), so share × plot is how far apart they are drawn. 0 on a chart big enough.
 */
export interface RadarChartOut { point: number; after: number; chained: boolean; tall: RadarChartTall; share: number }

/**
 * One label's claim on the room above (below) the plot: its height past its pin (`tall`), `gap` past it for the label
 * straight above (below) the middle, less `share` of the plot's width (how far inside the plot's edge it is pinned) and
 * `less` caption lines (the line the plot's margin keeps anyway, when no label is straight above it); plus its own move
 * out (`out`, a point's index, or -1).
 */
export interface RadarChartPushTerm { tall: RadarChartTall; gap: number; less: number; share: number; out: number }

/** A label's height past its pin as a RadarChartTall: `part` 1 for all of it, 0.5 for half of a level one. */
const radarChartTall = (p: RadarChartPoint, part: number): RadarChartTall => ({
  part, more: p.lines - 1, width: p.width, word: p.word, across: fine(Math.abs(p.axisX) / 2),
});

/**
 * How the labels keep apart on a small chart. On each side, the slanted labels in a half, from the middle row out, each
 * clear of the one before it (`outs`, in that order: an `after` always comes first). Then how much room the labels in
 * the top (bottom) half need past the plot, each as a term (radarChartPushCss): a label pinned |y| of the half plot out,
 * moved out by `out` and as tall as its lines, reaches tall + out − (1 − |y|) × plot / 2 past the plot's edge; the ones
 * level with the middle, half their lines. With a label straight above (below) the middle, that label moves out past
 * them by RADAR_CHART.gap; without one, the room is only theirs: a line less (the caption line kept there anyway).
 */
export function radarChartClear(points: RadarChartPoint[]): { top: RadarChartPushTerm[]; bottom: RadarChartPushTerm[]; outs: RadarChartOut[] } {
  const outs: RadarChartOut[] = [];
  (['start', 'end'] as const).forEach((align) => {
    // This side's labels from the top down; the top half walked from the middle row up, the bottom half down.
    const side = points.map((p, i) => ({ p, i })).filter(({ p }) => p.align === align).sort((a, b) => a.p.axisY - b.p.axisY);
    const walk = (k: number, step: 1 | -1, place: 'above' | 'below') => {
      for (; k >= 0 && k < side.length && side[k].p.place === place; k += step) {
        const near = side[k - step];
        if (!near || (near.p.place !== 'level' && near.p.place !== place)) continue;
        outs.push({
          point: side[k].i,
          after: near.i,
          chained: outs.some((o) => o.point === near.i),
          tall: radarChartTall(near.p, near.p.place === 'level' ? 0.5 : 1),
          share: fine(Math.abs(side[k].p.axisY - near.p.axisY) / 2),
        });
      }
    };
    const below = side.findIndex(({ p }) => p.place !== 'above');
    walk((below < 0 ? side.length : below) - 1, -1, 'above');
    const first = side.findIndex(({ p }) => p.place === 'below');
    if (first >= 0) walk(first, 1, 'below');
  });
  const half = (place: 'above' | 'below') => {
    const middle = points.some((p) => p.align === 'middle' && p.place === place);
    return points.flatMap((p, i): RadarChartPushTerm[] => (p.align === 'middle' || (p.place !== place && p.place !== 'level') ? [] : [{
      tall: radarChartTall(p, p.place === 'level' ? 0.5 : 1),
      gap: middle ? RADAR_CHART.gap : 0,
      less: middle ? 0 : 1,
      share: fine((1 - Math.abs(p.axisY)) / 2),
      out: outs.some((o) => o.point === i) ? i : -1,
    }]));
  };
  return { top: half('above'), bottom: half('below'), outs };
}

const LINE = 'var(--nv-type-caption-line, 1.25rem)';
const PLOT = 'var(--radar-chart-plot)';

/** A label's height past its pin as CSS: its lines, each step 0 while it fits its room and all of it once it doesn't. */
function radarChartTallCss(t: RadarChartTall): string {
  // A step: 0 while `em` fits the room, `lines` caption lines past it (the * 1000 makes the slope a cliff).
  const step = (em: number, lines: number) => `clamp(0px, calc((${em}em - 50cqw + ${t.across} * ${PLOT}) * 1000), ${fine(lines)} * ${LINE})`;
  return [`${t.part} * ${LINE}`, t.more > 0 ? step(t.width, t.more * t.part) : '', step(t.word, t.part)].filter(Boolean).join(' + ');
}

/** A label's height past its pin in points, a phone's: radarChartTallCss's sum. */
function radarChartTallPx(t: RadarChartTall, plot: number, width: number, em: number, line: number): number {
  const room = width / 2 - t.across * plot;
  return t.part * line * (1 + (t.width * em > room ? t.more : 0) + (t.word * em > room ? 1 : 0));
}

/** The CSS variable a moved label's move is in, on the chart (its label's own --radar-chart-out points at it). */
export const radarChartOutVar = (point: number): string => `--radar-chart-out-${point}`;

/** A slanted label's move out as CSS, for its radarChartOutVar. */
export function radarChartOutCss(o: RadarChartOut): string {
  const before = o.chained ? `var(${radarChartOutVar(o.after)}) + ` : '';
  return `max(0px, calc(${before}${radarChartTallCss(o.tall)} + ${RADAR_CHART.gap}px - ${o.share} * ${PLOT}))`;
}

/**
 * How far the label straight above (below) the middle moves out, and the plot's margin grows: the largest term, 0 on a
 * chart big enough. The web's as CSS (--radar-chart-push-top, -bottom), in caption lines and the plot's width; a phone's
 * in points (radarChartPush).
 */
export function radarChartPushCss(terms: RadarChartPushTerm[]): string {
  const list = terms.map((t) => {
    const less = t.less ? ` - ${t.less} * ${LINE}` : '';
    const out = t.out >= 0 ? ` + var(${radarChartOutVar(t.out)})` : '';
    return `calc(${radarChartTallCss(t.tall)} + ${t.gap}px - ${t.share} * ${PLOT}${less}${out})`;
  });
  return list.length ? `max(0px, ${list.join(', ')})` : '0px';
}

/**
 * Every CSS variable the web chart sets on itself from its points: the plot's width, the top and bottom labels' push,
 * and each moved label's move (its label's style: --radar-chart-out: var(radarChartOutVar(i))).
 */
export function radarChartCss(points: RadarChartPoint[]): Record<string, string> {
  const clear = radarChartClear(points);
  const vars: Record<string, string> = {
    '--radar-chart-plot': radarChartPlotCss(points),
    '--radar-chart-push-top': radarChartPushCss(clear.top),
    '--radar-chart-push-bottom': radarChartPushCss(clear.bottom),
  };
  clear.outs.forEach((o) => { vars[radarChartOutVar(o.point)] = radarChartOutCss(o); });
  return vars;
}

/** Each slanted label's move out in points, a phone's (0 for the others), by point: radarChartOutCss's sums, in order. */
export function radarChartOuts(outs: RadarChartOut[], count: number, plot: number, width: number, em: number, line: number): number[] {
  const moved: number[] = Array.from({ length: count }, () => 0);
  outs.forEach((o) => {
    moved[o.point] = round(Math.max(0, moved[o.after] + radarChartTallPx(o.tall, plot, width, em, line) + RADAR_CHART.gap - o.share * plot));
  });
  return moved;
}

/** radarChartPushCss's sum in points, in a chart `width` wide with its plot `plot` wide and its labels moved `moved`; `em` and `line`: the caption's size and line. */
export function radarChartPush(terms: RadarChartPushTerm[], moved: number[], plot: number, width: number, em: number, line: number): number {
  return round(Math.max(0, ...terms.map((t) => radarChartTallPx(t.tall, plot, width, em, line) + t.gap - t.share * plot - t.less * line + (t.out >= 0 ? moved[t.out] : 0))));
}

/**
 * The chart's box at a width (a phone's, from its layout): the plot's square in the middle as wide as its labels let it
 * be (radarChartPlot), the rest of the width beside it for the labels, and a line of the caption above and below it for
 * the top and bottom labels, and the room they move out by (the web: the plot's margin); `out`, how far each slanted
 * label moves out (up in the top half, down in the bottom). `em`: the caption's size.
 */
export function radarChartFrame(
  width: number, line: number, points: RadarChartPoint[], em: number,
): { width: number; height: number; plot: number; side: number; top: number; pushTop: number; pushBottom: number; out: number[] } {
  const plot = round(radarChartPlot(points, width, em));
  const clear = radarChartClear(points);
  const out = radarChartOuts(clear.outs, points.length, plot, width, em, line);
  const pushTop = radarChartPush(clear.top, out, plot, width, em, line);
  const pushBottom = radarChartPush(clear.bottom, out, plot, width, em, line);
  return { width, height: plot + line * 2 + pushTop + pushBottom, plot, side: round((width - plot) / 2), top: line + pushTop, pushTop, pushBottom, out };
}
