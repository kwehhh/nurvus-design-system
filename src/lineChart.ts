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
import { ColumnChartDatum, ColumnChartModel, ColumnChartModelInput, columnChartModel } from './columnChart';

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

/** ColumnChart's model, and the line through its points. */
export function lineChartModel(input: ColumnChartModelInput): LineChartModel {
  const model = columnChartModel(input);
  const top = model.ticks[model.ticks.length - 1].value;
  return { ...model, paths: lineChartPaths(model.columns.map((c) => c.value), top) };
}

/** Points are drawn when there are this many or fewer; with more, only the one under the pointer or the focus. */
export const LINE_CHART_DOTS = 31;

export type LineChartDatum = ColumnChartDatum;
