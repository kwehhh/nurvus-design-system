import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { ColumnChartKeyForm, columnChartDays, columnChartKey, columnChartPointer } from '../columnChart';
import { LineChartDatum, LineChartRow, LineChartSeries, LINE_CHART_DOTS, lineChartModel } from '../lineChart';
import '../components/Tooltip/Tooltip.scss';
import '../components/Table/Table.scss';
import '../components/LineChart/LineChart.scss';

export type { LineChartDatum, LineChartRow, LineChartSeries } from '../lineChart';
export type { ColumnChartKeyForm as LineChartKeyForm } from '../columnChart';

const SVG = 'http://www.w3.org/2000/svg';

export interface LineChartProps extends ElementProps {
  /** The points, in order: a key (a day as YYYY-MM-DD, an hour, any name) and a value of 0 or more; with `series`, a value in each series' field. */
  data?: LineChartDatum[] | LineChartRow[];
  /** Two to four lines on the one scale, each reading its own field, in the theme's chart colours, named in a legend and at each end. */
  series?: LineChartSeries[];
  /** What the chart shows, in a few words: it names the points and the table. */
  label?: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} requests`. */
  valueLabel?: (value: number) => string;
  /** A key in words, by where it goes: 'axis', 'short' (tooltip, table) or 'full' (a screen reader). */
  keyLabel?: (key: string, form: ColumnChartKeyForm) => string;
  /** The table's first column heading ("Day" for days, "Name" if not). */
  keyName?: string;
  /** The table's second column heading ("Value"); with `series`, each column is its series' name. */
  valueName?: string;
  /** How tall the plot is, in pixels (160). */
  height?: number;
  /** A faint wash of the line's colour under it (true). */
  area?: boolean;
  /** Draw every point (if you leave it out: when there are 31 or fewer). */
  dots?: boolean;
  /** The table under the chart, behind these words ("Show as a table"); false leaves it out. */
  table?: boolean | string;
  /**
   * Where the tooltip goes under a mouse or a pen: 'point' (over the column or the point, the default) or 'pointer'
   * (beside the pointer, going with it, the number on a line of its own). The keyboard and a finger keep 'point'.
   */
  tooltip?: 'point' | 'pointer';
  /**
   * The tooltip's colours: 'inverse' (the default: the text colour as its fill, as every Tooltip) or 'surface' (a
   * raised card of the theme's own surface with a hairline, the number in the text colour and the rest muted), for
   * a page of charts where a bright bubble would shout over the data.
   */
  tooltipVariant?: 'inverse' | 'surface';
  /** What the chart says when there are no points ("Nothing to show"). */
  emptyLabel?: string;
  /** The language of the numbers and dates. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, LineChartProps>;

/**
 * A line through one value for each key, smoothed, with a faint area under it. Same markup as the React LineChart, and
 * ColumnChart's pointer and tooltip. It keeps the tab stop itself: ← → Home End move it along the points, and update()
 * keeps it where it was.
 */
export default function LineChart(props: LineChartProps = {}): Root {
  // The point the keys moved the tab stop to, kept between builds.
  let moved = 0;
  return updatable(({
    data = [], series, label = '', valueLabel, keyLabel, keyName, valueName = 'Value', height = 160, area = true, dots, table = true,
    tooltip = 'point', tooltipVariant = 'inverse', emptyLabel = 'Nothing to show', locale, className, id, style, events, ...rest
  }: LineChartProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const n = data.length;
    if (moved > n - 1) moved = Math.max(0, n - 1);
    const model = lineChartModel({ data: data as LineChartDatum[], series, height, lang, focus: moved, valueLabel, keyLabel });
    const many = model.lines.length > 0;
    const vars: Record<string, string> = { '--line-chart-n': String(Math.max(1, n)), '--line-chart-gutter': `${model.gutter}ch`, '--line-chart-height': `${height}px` };
    if (many) vars['--line-chart-end'] = `${model.endWidth}ch`;
    const css = typeof style === 'string'
      ? `${style}${style && !/;\s*$/.test(style) ? ';' : ''} ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')}`
      : { ...(style || {}), ...vars };

    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'line-chart', CONSTANT.CLASS_PREFIX),
      id: fieldId(id as string | undefined, 'line-chart'),
      style: css,
      'data-dots': (dots ?? n <= LINE_CHART_DOTS) ? '' : undefined,
      'data-tooltip': tooltip === 'pointer' ? 'pointer' : undefined,
      'data-tooltip-variant': tooltipVariant === 'surface' ? 'surface' : undefined,
      'data-series': many ? String(model.lines.length) : undefined,
      ...rest,
      events,
      tag: 'div',
      children: n ? [
        many ? {
          tag: 'ul',
          className: 'line-chart-legend',
          children: model.lines.map((l) => ({
            tag: 'li',
            children: [{ tag: 'span', className: 'line-chart-key', 'data-series': String(l.index), 'aria-hidden': 'true', style: { '--line-chart-series': l.color } }, l.name],
          })),
        } : null,
        {
          className: 'line-chart-plot',
          children: [
            {
              className: 'line-chart-grid',
              'aria-hidden': 'true',
              children: model.ticks.map((t) => ({ tag: 'span', className: 'line-chart-gridline', style: { bottom: t.at }, children: { tag: 'span', className: 'line-chart-tick', children: t.text } })),
            },
            {
              tag: 'svg',
              namespace: SVG,
              className: 'line-chart-svg',
              viewBox: '0 0 100 100',
              preserveAspectRatio: 'none',
              'aria-hidden': 'true',
              focusable: 'false',
              children: many
                ? model.lines.map((l) => ({ tag: 'path', namespace: SVG, className: 'line-chart-path', 'data-series': String(l.index), style: { '--line-chart-series': l.color }, d: l.line }))
                : [
                  area && model.paths.area ? { tag: 'path', namespace: SVG, className: 'line-chart-area', d: model.paths.area } : null,
                  { tag: 'path', namespace: SVG, className: 'line-chart-path', d: model.paths.line },
                ],
            },
            {
              tag: 'ol',
              className: 'line-chart-cols',
              role: 'list',
              'aria-label': label,
              events: {
                keydown: (event: KeyboardEvent, list: HTMLElement) => {
                  const target = event.target as HTMLElement;
                  if (!target.matches('.line-chart-col')) return;
                  const cols = [...list.children] as HTMLElement[];
                  const next = columnChartKey(event.key, cols.indexOf(target), cols.length);
                  if (next === null) return;
                  event.preventDefault();
                  moved = next;
                  cols.forEach((c, i) => c.setAttribute('tabindex', i === next ? '0' : '-1'));
                  cols[next].focus();
                },
              },
              children: model.columns.map((c, i) => ({
                tag: 'li',
                className: 'line-chart-col',
                'data-key': c.key,
                'data-tip': c.tip,
                tabindex: c.focus ? '0' : '-1',
                children: [
                  ...(many
                    ? [
                      ...model.lines.map((l) => ({ tag: 'span', className: 'line-chart-dot', 'data-series': String(l.index), 'aria-hidden': 'true', style: { '--line-chart-series': l.color, bottom: l.heights[i] } })),
                      { tag: 'span', className: 'line-chart-peak', 'aria-hidden': 'true', style: { bottom: c.height } },
                    ]
                    : [{ tag: 'span', className: 'line-chart-dot', 'aria-hidden': 'true', style: { bottom: c.height } }]),
                  { tag: 'span', className: 'line-chart-say', children: c.say },
                ],
              })),
            },
            many ? {
              className: 'line-chart-ends',
              'aria-hidden': 'true',
              children: model.lines.map((l) => ({
                tag: 'span',
                className: 'line-chart-end',
                style: { bottom: l.end },
                children: [{ tag: 'span', className: 'line-chart-key', 'data-series': String(l.index), style: { '--line-chart-series': l.color } }, l.name],
              })),
            } : null,
          ],
        },
        {
          className: 'line-chart-axis',
          'aria-hidden': 'true',
          children: model.axis.map((a) => ({
            tag: 'span',
            className: 'line-chart-label',
            'data-align': a.align,
            style: a.align === 'center' ? { left: `${((a.index + 0.5) / n) * 100}%` } : undefined,
            children: a.text,
          })),
        },
        table !== false ? {
          tag: 'details',
          className: 'line-chart-table',
          children: [
            { tag: 'summary', children: typeof table === 'string' ? table : 'Show as a table' },
            {
              tag: 'table',
              className: 'line-chart-data table nurvus',
              children: [
                { tag: 'caption', className: 'line-chart-say', children: label },
                {
                  tag: 'thead',
                  children: {
                    tag: 'tr',
                    children: [
                      { tag: 'th', scope: 'col', children: keyName ?? (columnChartDays(data as LineChartDatum[]) ? 'Day' : 'Name') },
                      ...(many ? model.lines.map((l) => ({ tag: 'th', scope: 'col', children: l.name })) : [{ tag: 'th', scope: 'col', children: valueName }]),
                    ],
                  },
                },
                {
                  tag: 'tbody',
                  children: model.columns.map((c, i) => ({
                    tag: 'tr',
                    children: [
                      { tag: 'th', scope: 'row', children: c.short },
                      ...(many ? model.lines.map((l) => ({ tag: 'td', children: l.figures[i] })) : [{ tag: 'td', children: c.figure }]),
                    ],
                  })),
                },
              ],
            },
          ],
        } : null,
        {
          tag: 'span',
          className: 'line-chart-tip tooltip nurvus',
          'data-open': 'false',
          'data-placement': 'top',
          'data-align': 'start',
          'aria-hidden': 'true',
          children: { tag: 'span', className: 'tooltip-bubble' },
        },
      ] : { tag: 'p', className: 'line-chart-empty', children: emptyLabel },
    }) as Root;

    if (n) columnChartPointer(root, { cls: 'line-chart', mark: many ? 'line-chart-peak' : 'line-chart-dot' });
    return root;
  }, props);
}
