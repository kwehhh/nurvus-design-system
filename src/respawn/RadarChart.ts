import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import {
  RADAR_CHART, RADAR_CHART_VIEWBOX, RadarChartDatum, RadarChartHighlight, radarChartAt, radarChartModel, radarChartClear, radarChartCss, radarChartOutVar, radarChartPolygon, radarChartUnit,
} from '../radarChart';
import '../components/Table/Table.scss';
import '../components/RadarChart/RadarChart.scss';

export type { RadarChartDatum, RadarChartHighlight } from '../radarChart';

const SVG = 'http://www.w3.org/2000/svg';

export interface RadarChartProps extends ElementProps {
  /** The axes, clockwise from the top: a `label` and a `value` each (0 to `max`). */
  data?: RadarChartDatum[];
  /** What the chart shows, in a few words ("Skills"): it names the points' list and the table. */
  label?: string;
  /** The value the outer ring stands for (100). */
  max?: number;
  /** How many rings, the outer one included (4). */
  rings?: number;
  /** 'max' (the default), the highest point stands out; 'none', no point does. */
  highlight?: RadarChartHighlight;
  /** The number, written your way, in the table: (n) => `${n}%`. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} out of 100`. */
  valueLabel?: (value: number) => string;
  /** How wide the chart grows, in pixels (480). */
  size?: number;
  /** The table under the chart, behind these words ("Show as a table"); false leaves it out. */
  table?: boolean | string;
  /** The table's first column heading ("Name"). */
  keyName?: string;
  /** The table's second column heading ("Value"). */
  valueName?: string;
  /** What the chart says when there are no axes ("Nothing to show"). */
  emptyLabel?: string;
  /** What a screen reader hears after the highest point's value, punctuation and all (", the highest"; '（最高）' in Japanese). */
  highestLabel?: string;
  /** The language of the numbers. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, RadarChartProps>;

/**
 * Several scores of one thing, each on its own axis, joined into a shape. Same markup as the React RadarChart (the rules
 * in src/radarChart.ts). Nothing on it moves or takes the focus but the table's summary, so update() simply rebuilds it.
 */
export default function RadarChart(props: RadarChartProps = {}): Root {
  return updatable(({
    data = [], label = '', max = 100, rings = 4, highlight = 'max', format, valueLabel, size = 480, table = true,
    keyName = 'Name', valueName = 'Value', emptyLabel = 'Nothing to show', highestLabel = ', the highest', locale, className, id, style, events, ...rest
  }: RadarChartProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const model = radarChartModel({ data, lang, max, rings, highlight, format, valueLabel, highestLabel });
    const n = model.points.length;
    // The slanted labels that move out on a small chart, clear of the one level with the middle (radarChartClear).
    const moved = new Set(radarChartClear(model.points).outs.map((o) => o.point));
    // The sizes are src/radarChart.ts's, so React Native draws the same (20 Dec 2026); the plot's width as big as its
    // labels let it be, and how far the labels move out, worked out in CSS from the figure's width (radarChartCss).
    const vars: Record<string, string> = {
      '--radar-chart-size': `${size}px`,
      ...radarChartCss(model.points),
      '--radar-chart-dot': `${RADAR_CHART.dot}px`,
      '--radar-chart-peak': `${RADAR_CHART.peak}px`,
      '--radar-chart-glow': `${RADAR_CHART.glow}px`,
    };
    const css = typeof style === 'string'
      ? `${style}${style && !/;\s*$/.test(style) ? ';' : ''} ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')}`
      : { ...(style || {}), ...vars };
    const at = (x: number, y: number) => ({ '--radar-chart-x': `${radarChartAt(x)}%`, '--radar-chart-y': `${radarChartAt(y)}%` });
    // A moved label's move, from the chart's own variable for it.
    const out = (i: number) => (moved.has(i) ? { '--radar-chart-out': `var(${radarChartOutVar(i)})` } : {});
    const peak = (on: boolean) => (on ? { 'data-peak': '' } : {});
    const star = (hidden: boolean) => ({ tag: 'span', className: 'radar-chart-star', ...(hidden ? { 'aria-hidden': 'true' } : {}), children: ' \u2605' });

    return spawn<HTMLDivElement>({
      className: classNames(className, 'radar-chart', CONSTANT.CLASS_PREFIX),
      id: fieldId(id as string | undefined, 'radar-chart'),
      style: css,
      ...rest,
      events,
      tag: 'div',
      children: n ? [
        {
          className: 'radar-chart-figure',
          children: [
            {
              className: 'radar-chart-plot',
              children: [
                {
                  tag: 'svg',
                  namespace: SVG,
                  className: 'radar-chart-svg',
                  viewBox: RADAR_CHART_VIEWBOX,
                  'aria-hidden': 'true',
                  focusable: 'false',
                  children: [
                    ...model.rings.map((r) => (n > 2 ? {
                      tag: 'polygon',
                      namespace: SVG,
                      className: 'radar-chart-ring',
                      points: radarChartPolygon(model.points.map((p) => ({ x: p.axisX * r, y: p.axisY * r }))),
                      'stroke-opacity': String(RADAR_CHART.ringOpacity),
                    } : {
                      tag: 'circle', namespace: SVG, className: 'radar-chart-ring', cx: '0', cy: '0', r: String(radarChartUnit(r)), 'stroke-opacity': String(RADAR_CHART.ringOpacity),
                    })),
                    ...model.points.map((p) => ({
                      tag: 'line',
                      namespace: SVG,
                      className: 'radar-chart-axis',
                      x1: '0',
                      y1: '0',
                      x2: String(radarChartUnit(p.axisX)),
                      y2: String(radarChartUnit(p.axisY)),
                      'stroke-opacity': String(RADAR_CHART.axisOpacity),
                    })),
                    {
                      tag: 'polygon',
                      namespace: SVG,
                      className: 'radar-chart-shape',
                      points: radarChartPolygon(model.points),
                      'fill-opacity': String(RADAR_CHART.fillOpacity),
                      'stroke-width': String(RADAR_CHART.stroke),
                    },
                  ],
                },
                ...model.points.map((p) => ({ tag: 'span', className: 'radar-chart-dot', ...peak(p.peak), 'aria-hidden': 'true', style: at(p.x, p.y) })),
                ...model.points.map((p, i) => ({
                  tag: 'span',
                  className: 'radar-chart-label',
                  'data-align': p.align,
                  'data-place': p.place,
                  ...peak(p.peak),
                  'aria-hidden': 'true',
                  style: { ...at(p.labelX, p.labelY), ...out(i) },
                  children: [p.label, p.peak ? star(false) : null],
                })),
              ],
            },
            {
              tag: 'ol',
              className: 'radar-chart-points',
              role: 'list',
              'aria-label': label,
              children: model.points.map((p) => ({ tag: 'li', className: 'radar-chart-point', children: p.say })),
            },
          ],
        },
        table !== false ? {
          tag: 'details',
          className: 'radar-chart-table',
          children: [
            { tag: 'summary', children: typeof table === 'string' ? table : 'Show as a table' },
            {
              tag: 'table',
              className: 'radar-chart-data table nurvus',
              children: [
                { tag: 'caption', className: 'radar-chart-say', children: label },
                {
                  tag: 'thead',
                  children: {
                    tag: 'tr',
                    children: [
                      { tag: 'th', scope: 'col', children: keyName },
                      { tag: 'th', scope: 'col', children: valueName },
                    ],
                  },
                },
                {
                  tag: 'tbody',
                  children: model.points.map((p) => ({
                    tag: 'tr',
                    ...peak(p.peak),
                    children: [
                      {
                        tag: 'th',
                        scope: 'row',
                        children: [
                          p.label,
                          p.peak ? star(true) : null,
                          p.peak ? { tag: 'span', className: 'radar-chart-say', children: highestLabel } : null,
                        ],
                      },
                      { tag: 'td', children: p.text },
                    ],
                  })),
                },
              ],
            },
          ],
        } : null,
      ] : { tag: 'p', className: 'radar-chart-empty', children: emptyLabel },
    }) as Root;
  }, props);
}
