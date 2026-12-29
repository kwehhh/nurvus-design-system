import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import {
  ColumnChartDatum, ColumnChartKeyForm, columnChartDays, columnChartKey, columnChartModel, columnChartPointer,
} from '../columnChart';
import '../components/Tooltip/Tooltip.scss';
import '../components/Table/Table.scss';
import '../components/ColumnChart/ColumnChart.scss';

export type { ColumnChartDatum, ColumnChartKeyForm } from '../columnChart';

export interface ColumnChartProps extends ElementProps {
  /** The columns, in order: a key (a day as YYYY-MM-DD, or any name) and a value of 0 or more. */
  data?: ColumnChartDatum[];
  /** What the chart shows, in a few words ("People per day"): it names the columns and the table. */
  label?: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} people`. */
  valueLabel?: (value: number) => string;
  /** A key in words: 'axis' under a column, 'short' in the tooltip and the table, 'full' to a screen reader. */
  keyLabel?: (key: string, form: ColumnChartKeyForm) => string;
  /** The table's first column heading ("Day" for days, "Name" if not). */
  keyName?: string;
  /** The table's second column heading ("Value"). */
  valueName?: string;
  /** How tall the columns can grow, in pixels (160). */
  height?: number;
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
  /** What the chart says when there are no columns ("Nothing to show"). */
  emptyLabel?: string;
  /** The language of the numbers and dates. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, ColumnChartProps>;

/**
 * Columns from a baseline, one for each key, as tall as its value. Same markup as the React ColumnChart, and the same
 * pointer and tooltip (src/columnChart.ts). It keeps the tab stop itself: ← → Home End move it along the columns, and
 * update() keeps it where it was.
 */
export default function ColumnChart(props: ColumnChartProps = {}): Root {
  // The column the keys moved the tab stop to, kept between builds.
  let moved = 0;
  return updatable(({
    data = [], label = '', valueLabel, keyLabel, keyName, valueName = 'Value', height = 160, table = true,
    tooltip = 'point', tooltipVariant = 'inverse', emptyLabel = 'Nothing to show', locale, className, id, style, events, ...rest
  }: ColumnChartProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const n = data.length;
    if (moved > n - 1) moved = Math.max(0, n - 1);
    const model = columnChartModel({ data, lang, focus: moved, valueLabel, keyLabel });
    const vars = { '--column-chart-n': String(Math.max(1, n)), '--column-chart-gutter': `${model.gutter}ch`, '--column-chart-height': `${height}px` };
    const css = typeof style === 'string'
      ? `${style}${style && !/;\s*$/.test(style) ? ';' : ''} ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')}`
      : { ...(style || {}), ...vars };

    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'column-chart', CONSTANT.CLASS_PREFIX),
      id: fieldId(id as string | undefined, 'column-chart'),
      style: css,
      'data-tooltip': tooltip === 'pointer' ? 'pointer' : undefined,
      'data-tooltip-variant': tooltipVariant === 'surface' ? 'surface' : undefined,
      ...rest,
      events,
      tag: 'div',
      children: n ? [
        {
          className: 'column-chart-plot',
          children: [
            {
              className: 'column-chart-lines',
              'aria-hidden': 'true',
              children: model.ticks.map((t) => ({ tag: 'span', className: 'column-chart-line', style: { bottom: t.at }, children: { tag: 'span', className: 'column-chart-tick', children: t.text } })),
            },
            {
              tag: 'ol',
              className: 'column-chart-cols',
              role: 'list',
              'aria-label': label,
              events: {
                keydown: (event: KeyboardEvent, list: HTMLElement) => {
                  const target = event.target as HTMLElement;
                  if (!target.matches('.column-chart-col')) return;
                  const cols = [...list.children] as HTMLElement[];
                  const next = columnChartKey(event.key, cols.indexOf(target), cols.length);
                  if (next === null) return;
                  event.preventDefault();
                  moved = next;
                  cols.forEach((c, i) => c.setAttribute('tabindex', i === next ? '0' : '-1'));
                  cols[next].focus();
                },
              },
              children: model.columns.map((c) => ({
                tag: 'li',
                className: 'column-chart-col',
                'data-key': c.key,
                'data-tip': c.tip,
                'data-zero': c.value ? undefined : 'true',
                tabindex: c.focus ? '0' : '-1',
                children: [
                  { tag: 'span', className: 'column-chart-bar', 'aria-hidden': 'true', style: { height: c.height } },
                  { tag: 'span', className: 'column-chart-say', children: c.say },
                ],
              })),
            },
          ],
        },
        {
          className: 'column-chart-axis',
          'aria-hidden': 'true',
          children: model.axis.map((a) => ({
            tag: 'span',
            className: 'column-chart-label',
            'data-align': a.align,
            style: a.align === 'center' ? { left: `${((a.index + 0.5) / n) * 100}%` } : undefined,
            children: a.text,
          })),
        },
        table !== false ? {
          tag: 'details',
          className: 'column-chart-table',
          children: [
            { tag: 'summary', children: typeof table === 'string' ? table : 'Show as a table' },
            {
              tag: 'table',
              className: 'column-chart-data table nurvus',
              children: [
                { tag: 'caption', className: 'column-chart-say', children: label },
                { tag: 'thead', children: { tag: 'tr', children: [{ tag: 'th', scope: 'col', children: keyName ?? (columnChartDays(data) ? 'Day' : 'Name') }, { tag: 'th', scope: 'col', children: valueName }] } },
                { tag: 'tbody', children: model.columns.map((c) => ({ tag: 'tr', children: [{ tag: 'th', scope: 'row', children: c.short }, { tag: 'td', children: c.figure }] })) },
              ],
            },
          ],
        } : null,
        {
          tag: 'span',
          className: 'column-chart-tip tooltip nurvus',
          'data-open': 'false',
          'data-placement': 'top',
          'data-align': 'start',
          'aria-hidden': 'true',
          children: { tag: 'span', className: 'tooltip-bubble' },
        },
      ] : { tag: 'p', className: 'column-chart-empty', children: emptyLabel },
    }) as Root;

    if (n) columnChartPointer(root);
    return root;
  }, props);
}
