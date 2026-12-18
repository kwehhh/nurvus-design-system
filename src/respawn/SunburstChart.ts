import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { SunburstChartDatum, SunburstChartSort, sunburstChartModel, sunburstChartPointer } from '../sunburstChart';
import '../components/Table/Table.scss';
import '../components/SunburstChart/SunburstChart.scss';

export type { SunburstChartDatum, SunburstChartSort } from '../sunburstChart';

const SVG = 'http://www.w3.org/2000/svg';

export interface SunburstChartProps extends ElementProps {
  /** The inner ring, each with its parts outward: a `name`, and a `value` (a leaf) or `children` (a branch). `muted` draws an outline. */
  data?: SunburstChartDatum[];
  /** What the chart shows, in a few words: it names the arcs' list and the table. */
  label?: string;
  /** The number, written your way: (n) => `${(n / 1024).toFixed(1)} KB`. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} kilobytes`. */
  valueLabel?: (value: number) => string;
  /** A few words over the number in the middle while nothing is pointed at. */
  centerLabel?: string;
  /** 'value' (the default), each ring's largest first; 'none', the order you give. */
  sort?: SunburstChartSort;
  /** How wide the chart is, in pixels (280). */
  size?: number;
  /** The inner ring named beside the chart (true). */
  legend?: boolean;
  /** The table under the chart, behind these words ("Show as a table"); false leaves it out. */
  table?: boolean | string;
  /** The table's first column heading ("Name"). */
  keyName?: string;
  /** The table's second column heading ("Value"). */
  valueName?: string;
  /** What the chart says when there is nothing to draw ("Nothing to show"). */
  emptyLabel?: string;
  /** The language of the numbers. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, SunburstChartProps>;

/**
 * A whole and its parts, in rings. Same markup as the React SunburstChart (the rules in src/sunburstChart.ts); the
 * pointer and the keys are the same helper, attached to each build.
 */
export default function SunburstChart(props: SunburstChartProps = {}): Root {
  return updatable(({
    data = [], label = '', format, valueLabel, centerLabel, sort = 'value', size = 280, legend = true, table = true,
    keyName = 'Name', valueName = 'Value', emptyLabel = 'Nothing to show', locale, className, id, style, events, ...rest
  }: SunburstChartProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const model = sunburstChartModel({ data, lang, format, valueLabel, sort, centerLabel, size });
    const n = model.arcs.length;
    const vars: Record<string, string> = { '--sunburst-chart-size': `${size}px`, '--sunburst-chart-hole': `${model.hole}%` };
    const css = typeof style === 'string'
      ? `${style}${style && !/;\s*$/.test(style) ? ';' : ''} ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')}`
      : { ...(style || {}), ...vars };
    const mark = (series: number) => (series ? { 'data-series': String(series) } : { 'data-muted': '' });

    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'sunburst-chart', CONSTANT.CLASS_PREFIX),
      id: fieldId(id as string | undefined, 'sunburst-chart'),
      style: css,
      ...rest,
      events,
      tag: 'div',
      children: n ? [
        {
          className: 'sunburst-chart-figure',
          children: [
            {
              tag: 'svg',
              namespace: SVG,
              className: 'sunburst-chart-svg',
              viewBox: '0 0 200 200',
              'aria-hidden': 'true',
              focusable: 'false',
              children: model.arcs.map((a) => ({
                tag: 'path', namespace: SVG, className: 'sunburst-chart-arc', 'data-path': a.path, 'data-depth': String(a.depth), ...mark(a.series), d: a.d,
              })),
            },
            {
              className: 'sunburst-chart-middle',
              'aria-hidden': 'true',
              children: (['name', 'value', 'share'] as const).map((k) => ({
                tag: 'span', className: `sunburst-chart-${k}`, 'data-rest': model.rest[k], children: model.rest[k],
              })),
            },
            {
              tag: 'ol',
              className: 'sunburst-chart-parts',
              role: 'list',
              'aria-label': label,
              children: model.arcs.map((a, i) => ({
                tag: 'li',
                className: 'sunburst-chart-part',
                'data-path': a.path,
                'data-name': a.name,
                'data-text': a.text,
                'data-share': a.share,
                tabindex: i === 0 ? '0' : '-1',
                children: a.say,
              })),
            },
          ],
        },
        legend ? {
          tag: 'ul',
          className: 'sunburst-chart-legend',
          children: model.legend.map((k) => ({
            tag: 'li',
            children: [
              { tag: 'span', className: 'sunburst-chart-key', ...mark(k.series), 'aria-hidden': 'true' },
              { tag: 'span', className: 'sunburst-chart-key-name', children: k.name },
              { tag: 'span', className: 'sunburst-chart-key-value', children: k.text },
            ],
          })),
        } : null,
        table !== false ? {
          tag: 'details',
          className: 'sunburst-chart-table',
          children: [
            { tag: 'summary', children: typeof table === 'string' ? table : 'Show as a table' },
            {
              tag: 'table',
              className: 'sunburst-chart-data table nurvus',
              children: [
                { tag: 'caption', className: 'sunburst-chart-say', children: label },
                {
                  tag: 'thead',
                  children: {
                    tag: 'tr',
                    children: [
                      { tag: 'th', scope: 'col', children: keyName },
                      { tag: 'th', scope: 'col', children: valueName },
                      { tag: 'th', scope: 'col', children: 'Share' },
                    ],
                  },
                },
                {
                  tag: 'tbody',
                  children: model.rows.map((r) => ({
                    tag: 'tr',
                    'data-depth': String(r.depth),
                    children: [
                      {
                        tag: 'th',
                        scope: 'row',
                        style: { '--sunburst-chart-depth': String(r.depth - 1) },
                        children: [r.branch.length ? { tag: 'span', className: 'sunburst-chart-say', children: `${r.branch.join(', ')}, ` } : null, r.name],
                      },
                      { tag: 'td', children: r.text },
                      { tag: 'td', children: r.percent },
                    ],
                  })),
                },
              ],
            },
          ],
        } : null,
      ] : { tag: 'p', className: 'sunburst-chart-empty', children: emptyLabel },
    }) as Root;

    if (n) sunburstChartPointer(root);
    return root;
  }, props);
}
