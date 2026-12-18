// SunburstChart's rules, shared by the React and the Respawn SunburstChart (no React here): the rings and their arcs,
// each arc's colour, words and share, the middle's words, the legend and the table's rows; and the pointer and the keys
// (sunburstChartPointer), which both versions attach to the drawn chart.
//
// From the bundle analyzers' sunburst (rollup-plugin-visualizer, the one Vite uses; John, 18 Dec 2026, on the Bundle
// Size page: "yeah i like this style of visual analyzer", "use the example I shared"). A whole in the middle, its parts
// in a ring round it, their parts in the next ring out. The chart rules it keeps: the inner ring's branches take the
// theme's chart colours in the order given (chart-1 to chart-4: never cycled, a fifth folds into Other) and each branch's
// outer rings a lighter tint of its colour; a 2px gap between arcs; a muted branch (what is left out, "Other") is plain
// light grey, no chart colour; numbers and names in the text colours, never the arcs' colours.

/** One arc: a name, and a value (a leaf), or children (a branch, as big as its children together). */
export interface SunburstChartDatum {
  /** Its name: in the middle while it is pointed at or focused, in the legend (the inner ring), the table and to a screen reader. */
  name: string;
  /** How big a leaf is (0 or more). A branch is the sum of its children, so leave it out on a branch. */
  value?: number;
  /** Its parts, drawn in the next ring out, inside its own share of the circle. */
  children?: SunburstChartDatum[];
  /** Drawn in plain light grey, not a chart colour, with all its parts: what is left out, or "Other". */
  muted?: boolean;
}

/** The order of each ring's arcs: 'value', the largest first (two the same keep their order), or 'none', as given. */
export type SunburstChartSort = 'value' | 'none';

/** One drawn arc. */
export interface SunburstChartArc {
  /** Its place: the indexes of the branch it is in, drawn order, "1.3" (the inner ring's second arc's fourth part). */
  path: string;
  /** 1 for the inner ring. */
  depth: number;
  name: string;
  /** Its value, as `format` writes it. */
  text: string;
  /** Its share of the whole, and the whole: "5% of 62.8 KB". */
  share: string;
  /** What a screen reader reads: its branch's names, the value in words and the share ("Core, Core styles: 2.3 KB, 4%"). */
  say: string;
  /** The SVG path, in a 200 × 200 box. */
  d: string;
  /** Its colour, chart-1 to chart-4 (a lighter tint past the inner ring), or 0 for a muted arc (light grey). */
  series: number;
}

/** One row of the table: every node, a zero too, in the drawn order. */
export interface SunburstChartRow {
  path: string;
  depth: number;
  name: string;
  /** The names of the branches it is in, inner ring first, without its own. */
  branch: string[];
  text: string;
  /** Its share of the whole ("5%"). */
  percent: string;
}

/** The inner ring, as the legend names it. */
export interface SunburstChartKey {
  path: string;
  name: string;
  text: string;
  series: number;
}

export interface SunburstChartModel {
  arcs: SunburstChartArc[];
  rows: SunburstChartRow[];
  legend: SunburstChartKey[];
  /** What the middle says while nothing is pointed at or focused. */
  rest: { name: string; value: string; share: string };
  /** The hole's radius, a share of the chart's width ("44%" of a 200 box's 100 is its diameter in the chart's width). */
  hole: number;
  /** The whole: every leaf, muted ones too. */
  total: number;
}

export interface SunburstChartOptions {
  data: SunburstChartDatum[];
  lang: string;
  format?: (value: number) => string;
  valueLabel?: (value: number) => string;
  sort?: SunburstChartSort;
  /** The words over the number in the middle while nothing is pointed at. */
  centerLabel?: string;
  /** The chart's width in pixels: the 2px gaps are drawn at it. */
  size?: number;
}

const BOX = 100; // the centre of the 200 box, and its outer radius
const round = (v: number) => Math.round(v * 1000) / 1000;
const at = (r: number, a: number) => `${round(BOX + r * Math.sin(a))},${round(BOX - r * Math.cos(a))}`;

/** A ring's arc from angle a0 to a1 (radians, clockwise from 12 o'clock), radius r0 to r1, `gap` wide on every side. */
export function sunburstChartArc(a0: number, a1: number, r0: number, r1: number, gap: number): string {
  const span = a1 - a0;
  if (span >= Math.PI * 2 - 1e-9) {
    // The whole ring: two circles, the hole cut out (fill-rule: evenodd).
    return `M${at(r1, 0)}A${round(r1)},${round(r1)} 0 1 1 ${at(r1, Math.PI)}A${round(r1)},${round(r1)} 0 1 1 ${at(r1, 0)}Z`
      + `M${at(r0, 0)}A${round(r0)},${round(r0)} 0 1 0 ${at(r0, Math.PI)}A${round(r0)},${round(r0)} 0 1 0 ${at(r0, 0)}Z`;
  }
  // The gap is as wide at the inner edge as at the outer one; a sliver keeps at least half its width.
  const pad = (r: number) => Math.min(gap / 2 / r, span / 4);
  const p0 = pad(r0); const p1 = pad(r1);
  const big = (p: number) => (span - 2 * p > Math.PI ? 1 : 0);
  return `M${at(r1, a0 + p1)}A${round(r1)},${round(r1)} 0 ${big(p1)} 1 ${at(r1, a1 - p1)}`
    + `L${at(r0, a1 - p0)}A${round(r0)},${round(r0)} 0 ${big(p0)} 0 ${at(r0, a0 + p0)}Z`;
}

interface Branch { d: SunburstChartDatum; value: number; series: number; kids: Branch[] }

/** Every arc, row and word of the chart, from the data. */
export function sunburstChartModel({ data, lang, format, valueLabel, sort = 'value', centerLabel, size = 280 }: SunburstChartOptions): SunburstChartModel {
  const write = (v: number) => (format ? format(v) : v.toLocaleString(lang));
  const say = (v: number) => (valueLabel ? valueLabel(v) : write(v));
  // The inner ring's branches that aren't muted take chart-1 to chart-4 in the order given; a fifth is drawn muted.
  let next = 0;
  const grow = (d: SunburstChartDatum, series: number): Branch => {
    const kids = (d.children || []).map((c) => grow(c, c.muted ? 0 : series));
    const value = d.children && d.children.length ? kids.reduce((s, k) => s + k.value, 0) : Math.max(0, d.value || 0);
    return { d, value, series, kids };
  };
  const top = data.map((d) => {
    const series = !d.muted && next < 4 ? (next += 1) : 0;
    return grow(d, series);
  });
  const order = (list: Branch[]) => (sort === 'none' ? list : list.map((n, i) => ({ n, i })).sort((a, b) => (b.n.value - a.n.value) || (a.i - b.i)).map((x) => x.n));
  const total = top.reduce((s, n) => s + n.value, 0);
  // What is drawn filled: every leaf that is not muted (a muted part inside a filled branch is not).
  const fill = (n: Branch): number => (n.kids.length ? n.kids.reduce((s, k) => s + fill(k), 0) : (n.series ? n.value : 0));
  const filled = top.reduce((s, n) => s + fill(n), 0);
  const pct = (v: number) => {
    const r = total > 0 ? v / total : 0;
    const f = (x: number, digits: number) => x.toLocaleString(lang, { style: 'percent', maximumFractionDigits: digits });
    if (r === 0 || r >= 0.01) return f(r, 0);
    return r < 0.001 ? `<${f(0.001, 1)}` : f(r, 1);
  };
  const whole = write(total);
  const depthOf = (list: Branch[]): number => list.reduce((m, n) => (n.value > 0 ? Math.max(m, 1 + depthOf(n.kids)) : m), 0);
  const rings = Math.max(1, depthOf(top));
  const hole = rings <= 2 ? 44 : 36;
  const width = (BOX - 1 - hole) / rings;
  const gap = (2 * 200) / Math.max(120, size);

  const arcs: SunburstChartArc[] = []; const rows: SunburstChartRow[] = [];
  const walk = (list: Branch[], depth: number, a0: number, span: number, branch: string[], prefix: string) => {
    const parentValue = list.reduce((s, n) => s + n.value, 0);
    let a = a0;
    order(list).forEach((n, i) => {
      const path = prefix ? `${prefix}.${i}` : String(i);
      const share = parentValue > 0 ? (n.value / parentValue) * span : 0;
      const text = write(n.value);
      rows.push({ path, depth, name: n.d.name, branch, text, percent: pct(n.value) });
      if (n.value > 0) {
        const r0 = hole + (depth - 1) * width + gap / 2;
        arcs.push({
          path,
          depth,
          name: n.d.name,
          text,
          share: `${pct(n.value)} of ${whole}`,
          say: `${[...branch, n.d.name].join(', ')}: ${say(n.value)}, ${pct(n.value)}`,
          d: sunburstChartArc(a, a + share, r0, r0 + width - gap, gap),
          series: n.series,
        });
        walk(n.kids, depth + 1, a, share, [...branch, n.d.name], path);
      }
      a += share;
    });
  };
  walk(top, 1, 0, Math.PI * 2, [], '');

  const muted = filled < total;
  return {
    arcs,
    rows,
    legend: order(top).map((n, i) => ({ path: String(i), name: n.d.name, text: write(n.value), series: n.series })),
    rest: { name: centerLabel || '', value: write(muted ? filled : total), share: muted ? `${pct(filled)} of ${whole}` : '' },
    hole,
    total,
  };
}

/** The pointer and the keys, on a drawn chart (both versions): the middle names what is under them. */
export interface SunburstChartPointer {
  detach: () => void;
}

const live = new WeakMap<HTMLElement, SunburstChartPointer>();

/**
 * Pointing at an arc, or focusing its item (the list a screen reader reads, one tab stop), writes its name, value and
 * share in the middle and dims every arc but it, the branch it is in and its parts; a focused one is ringed. Leaving
 * puts the middle back. ← → (and ↑ ↓) move the focus along the arcs in order, Home and End to the ends. A press on a
 * phone shows an arc until the next press, or a press anywhere else.
 */
export function sunburstChartPointer(root: HTMLElement): SunburstChartPointer {
  const old = live.get(root);
  if (old) old.detach();
  const figure = root.querySelector<HTMLElement>('.sunburst-chart-figure');
  const list = root.querySelector<HTMLElement>('.sunburst-chart-parts');
  if (!figure || !list) return { detach: () => undefined };
  const parts = () => [...list.querySelectorAll<HTMLElement>('.sunburst-chart-part')];
  const arcs = () => [...root.querySelectorAll<SVGElement>('.sunburst-chart-arc')];
  const words = (k: string) => root.querySelector<HTMLElement>(`.sunburst-chart-${k}`);
  const related = (a: string, b: string) => a === b || a.startsWith(`${b}.`) || b.startsWith(`${a}.`);
  let pinned = false;

  function show(path: string, ring: boolean) {
    const part = list!.querySelector<HTMLElement>(`.sunburst-chart-part[data-path="${path}"]`);
    if (!part) return;
    arcs().forEach((a) => {
      const p = a.getAttribute('data-path') || '';
      if (related(p, path)) a.removeAttribute('data-dim'); else a.setAttribute('data-dim', '');
      if (ring && p === path) a.setAttribute('data-focus', ''); else a.removeAttribute('data-focus');
    });
    [['name', part.dataset.name], ['value', part.dataset.text], ['share', part.dataset.share]].forEach(([k, v]) => {
      const el = words(k as string);
      if (el) el.textContent = v || '';
    });
    root.setAttribute('data-active', path);
  }
  function rest() {
    arcs().forEach((a) => { a.removeAttribute('data-dim'); a.removeAttribute('data-focus'); });
    ['name', 'value', 'share'].forEach((k) => {
      const el = words(k);
      if (el) el.textContent = el.dataset.rest || '';
    });
    root.removeAttribute('data-active');
  }
  const focused = () => {
    const el = document.activeElement;
    return el instanceof HTMLElement && el.classList.contains('sunburst-chart-part') && list.contains(el) ? el : null;
  };
  const arcAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<SVGElement>('.sunburst-chart-arc') : null);

  const over = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const arc = arcAt(event.target);
    if (arc && root.contains(arc)) show(arc.getAttribute('data-path') || '', false);
  };
  const leave = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const f = focused();
    if (f) show(f.dataset.path || '', true); else rest();
  };
  const down = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return;
    const arc = arcAt(event.target);
    if (arc && root.contains(arc)) { pinned = true; show(arc.getAttribute('data-path') || '', false); }
  };
  const away = (event: PointerEvent) => {
    if (!root.isConnected) { document.removeEventListener('pointerdown', away); return; }
    if (pinned && !figure.contains(event.target as Node)) { pinned = false; rest(); }
  };
  const focusin = (event: FocusEvent) => {
    const part = event.target as HTMLElement;
    if (!part.classList || !part.classList.contains('sunburst-chart-part')) return;
    // One tab stop: the focused item (a rebuild can leave another at 0).
    parts().forEach((p) => p.setAttribute('tabindex', p === part ? '0' : '-1'));
    show(part.dataset.path || '', true);
  };
  const focusout = (event: FocusEvent) => {
    const to = event.relatedTarget;
    if (!(to instanceof Element && list.contains(to))) rest();
  };
  const key = (event: KeyboardEvent) => {
    const part = event.target as HTMLElement;
    if (!part.classList || !part.classList.contains('sunburst-chart-part')) return;
    const all = parts(); const i = all.indexOf(part); const n = all.length;
    const to = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? Math.max(0, i - 1)
      : event.key === 'ArrowRight' || event.key === 'ArrowDown' ? Math.min(n - 1, i + 1)
        : event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : null;
    if (to === null) return;
    event.preventDefault();
    all.forEach((p, j) => p.setAttribute('tabindex', j === to ? '0' : '-1'));
    all[to].focus();
  };

  figure.addEventListener('pointerover', over);
  figure.addEventListener('pointerleave', leave);
  figure.addEventListener('pointerdown', down);
  document.addEventListener('pointerdown', away);
  list.addEventListener('focusin', focusin);
  list.addEventListener('focusout', focusout);
  list.addEventListener('keydown', key);
  const pointer = {
    detach: () => {
      figure.removeEventListener('pointerover', over);
      figure.removeEventListener('pointerleave', leave);
      figure.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerdown', away);
      list.removeEventListener('focusin', focusin);
      list.removeEventListener('focusout', focusout);
      list.removeEventListener('keydown', key);
      live.delete(root);
    },
  };
  live.set(root, pointer);
  return pointer;
}
