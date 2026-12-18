// LineChart's own rules, shared by the React and the Respawn LineChart (no React here). The rest is ColumnChart's
// (src/columnChart.ts): the scale and its whole-number lines, the words for each point, the labels under the chart, the
// keys that move the focus, and the pointer and its tooltip; a LineChart is a ColumnChart drawn as a line.
//
// From johnyagiz.dev's private stats page (By hour; and GoAccess's Time Distribution, John, 17 Dec 2026: "can you make
// a line chart similar to theirs?"), then "YES do all this". The chart rules it keeps: one series in one colour (the
// accent), so no legend; a 2 line, smoothed without overshooting (a monotone curve: it never dips under zero or above
// the top between two points), the area under it a faint wash of the same colour; points 8 across, drawn when there
// are few enough (31 or fewer) and on the point under the pointer or the focus; the same scale, words and table as
// ColumnChart.
import { ColumnChartDatum, ColumnChartKeyForm, ColumnChartModel, ColumnChartModelInput, columnChartKeyWords, columnChartModel } from './columnChart';

/** The line and the area under it, as SVG paths in a 100 × 100 box (the plot, stretched to its size). */
export interface LineChartPaths {
  line: string;
  area: string;
}

export interface LineChartModel extends ColumnChartModel {
  paths: LineChartPaths;
}

const round = (v: number) => Math.round(v * 1000) / 1000;

/**
 * The points' line, through the middle of each point's share of the width, at its height: a monotone cubic
 * (Fritsch–Carlson), so between two points it never goes past either (no bump above the top, no dip under zero).
 */
export function lineChartPaths(values: number[], top: number): LineChartPaths {
  const n = values.length;
  if (!n) return { line: '', area: '' };
  const x = values.map((_, i) => ((i + 0.5) / n) * 100);
  const y = values.map((v) => 100 - (top > 0 ? (v / top) * 100 : 0));
  if (n === 1) return { line: `M${round(x[0])},${round(y[0])}`, area: '' };
  const m = x.slice(1).map((_, i) => (y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  const t = y.map((_, i) => (i === 0 ? m[0] : i === n - 1 ? m[n - 2] : m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2));
  m.forEach((mi, i) => {
    if (mi === 0) { t[i] = 0; t[i + 1] = 0; return; }
    const a = t[i] / mi; const b = t[i + 1] / mi; const s = a * a + b * b;
    if (s > 9) { const tau = 3 / Math.sqrt(s); t[i] = tau * a * mi; t[i + 1] = tau * b * mi; }
  });
  let line = `M${round(x[0])},${round(y[0])}`;
  for (let i = 0; i < n - 1; i += 1) {
    const d = (x[i + 1] - x[i]) / 3;
    line += `C${round(x[i] + d)},${round(y[i] + t[i] * d)} ${round(x[i + 1] - d)},${round(y[i + 1] - t[i + 1] * d)} ${round(x[i + 1])},${round(y[i + 1])}`;
  }
  return { line, area: `${line}L${round(x[n - 1])},100L${round(x[0])},100Z` };
}

/**
 * One line of a chart with more than one (John, 17 Dec 2026: "add all of these", the trial's people, bots and others per
 * day on one chart): which field of each point it reads, and its name, in the legend, at the line's end, in the
 * tooltip, the table and to a screen reader. Keep names short: they sit to the right of the chart.
 */
export interface LineChartSeries {
  dataKey: string;
  name: string;
}

/** A point of a chart with more than one line: its key, and a value of 0 or more in each series' field. */
export type LineChartRow = { key: string } & Record<string, unknown>;

/** One line as both versions draw it (a chart with more than one). */
export interface LineChartLine {
  /** 1 to 4: its place in the series, and its colour (the theme's chart-1 to chart-4). */
  index: number;
  name: string;
  /** Its colour, as CSS. */
  color: string;
  line: string;
  /** Each point's height on the plot, a percentage ("40%"). */
  heights: string[];
  /** Each value as a number in the reader's language, for the table. */
  figures: string[];
  /** Where its name sits at its end, from the bottom of the plot ("40%"): at its last point, moved off the others. */
  end: string;
}

export interface LineChartModelInput extends ColumnChartModelInput {
  /** Two to four lines: each reads its own field of every point (data is then LineChartRow[]). */
  series?: LineChartSeries[];
  /** The plot's height in pixels (160): how far apart the names at the lines' ends must be. */
  height?: number;
}

export interface LineChartModel extends ColumnChartModel {
  paths: LineChartPaths;
  /** The lines of a chart with more than one ([] for one line: `paths` draws it). */
  lines: LineChartLine[];
  /** How wide the names at the lines' ends need to be, in ch (the longest one). */
  endWidth: number;
}

/** The most lines on one chart: the theme's four chart colours. A fifth folds into Other, or goes on a chart of its own. */
export const LINE_CHART_SERIES = 4;

const pct = (v: number) => `${Math.round(v * 10000) / 100}%`;
const amount = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);

/**
 * The names at the lines' ends, from the bottom (percentages of the plot): each at its line's last point, then moved
 * apart until two are at least `gap` apart, and kept inside the plot.
 */
export function lineChartEnds(ends: number[], gap: number): number[] {
  const order = ends.map((at, i) => ({ at, i })).sort((a, b) => a.at - b.at || a.i - b.i);
  for (let k = 1; k < order.length; k += 1) order[k].at = Math.max(order[k].at, order[k - 1].at + gap);
  const over = order.length ? order[order.length - 1].at - 100 : 0;
  if (over > 0) {
    order[order.length - 1].at = 100;
    for (let k = order.length - 2; k >= 0; k -= 1) order[k].at = Math.min(order[k].at, order[k + 1].at - gap);
  }
  const out: number[] = [];
  order.forEach(({ at, i }) => { out[i] = Math.max(0, at); });
  return out;
}

/** ColumnChart's model and the line through its points; with `series`, a line for each (up to four). */
export function lineChartModel(input: LineChartModelInput): LineChartModel {
  const { series, height = 160, ...rest } = input;
  const shown = (series || []).slice(0, LINE_CHART_SERIES);
  if (shown.length < 2) {
    // One line: the series' field read as the value, or the data as it is.
    const data = shown.length ? (input.data as unknown as LineChartRow[]).map((r) => ({ key: r.key, value: amount(r[shown[0].dataKey]) })) : rest.data;
    const model = columnChartModel({ ...rest, data });
    const top = model.ticks[model.ticks.length - 1].value;
    return { ...model, paths: lineChartPaths(model.columns.map((c) => c.value), top), lines: [], endWidth: 0 };
  }
  const rows = input.data as unknown as LineChartRow[];
  const values = shown.map((s) => rows.map((r) => amount(r[s.dataKey])));
  // The scale and the tooltip's place come from each point's highest value.
  const model = columnChartModel({ ...rest, data: rows.map((r, i) => ({ key: r.key, value: Math.max(...values.map((v) => v[i])) })) });
  const top = model.ticks[model.ticks.length - 1].value;
  const number = (v: number) => v.toLocaleString(input.lang);
  const words = input.valueLabel || number;
  const key = (k: string, form: ColumnChartKeyForm) => (input.keyLabel ? input.keyLabel(k, form) : columnChartKeyWords(k, form, input.lang));
  const each = (i: number) => shown.map((s, k) => `${s.name} ${words(values[k][i])}`);
  const n = rows.length;
  const ends = lineChartEnds(values.map((v) => (top > 0 ? (v[n - 1] / top) * 100 : 0)), (18 / Math.max(40, height)) * 100);
  return {
    ...model,
    columns: model.columns.map((c, i) => ({
      ...c,
      say: `${key(c.key, 'full')}: ${each(i).join(', ')}`,
      tip: `${key(c.key, 'short')} · ${each(i).join(' · ')}`,
    })),
    paths: { line: '', area: '' },
    lines: shown.map((s, k) => ({
      index: k + 1,
      name: s.name,
      color: `var(--nv-chart-${k + 1})`,
      line: lineChartPaths(values[k], top).line,
      heights: values[k].map((v) => pct(top > 0 ? v / top : 0)),
      figures: values[k].map(number),
      end: pct(ends[k] / 100),
    })),
    endWidth: Math.max(...shown.map((s) => s.name.length)),
  };
}

/** Points are drawn when there are this many or fewer; with more, only the one under the pointer or the focus. */
export const LINE_CHART_DOTS = 31;

export type LineChartDatum = ColumnChartDatum;
