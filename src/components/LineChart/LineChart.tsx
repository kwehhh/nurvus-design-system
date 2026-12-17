import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { ColumnChartKeyForm, columnChartDays, columnChartKey, columnChartPointer } from '../../columnChart';
import { LineChartDatum, LINE_CHART_DOTS, lineChartModel } from '../../lineChart';
import '../Tooltip/Tooltip.scss';
import '../Table/Table.scss';
import './LineChart.scss';

export type { LineChartDatum } from '../../lineChart';
export type { ColumnChartKeyForm as LineChartKeyForm } from '../../columnChart';

export interface LineChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The points, in order: a key (a day as YYYY-MM-DD, an hour, any name) and a value of 0 or more. */
  data: LineChartDatum[];
  /** What the chart shows, in a few words ("Requests by hour"): it names the points and the table. */
  label: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} requests`. The number alone if you leave it out. */
  valueLabel?: (value: number) => string;
  /**
   * A key in words, by where it goes: 'axis' under the chart, 'short' in the tooltip and the table, 'full' to a screen
   * reader. Days (YYYY-MM-DD) are written as dates in the reader's language if you leave it out; other keys as they are.
   */
  keyLabel?: (key: string, form: ColumnChartKeyForm) => string;
  /** The table's first column heading. "Day" when the keys are days, "Name" if not. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /** How tall the plot is, in pixels. 160 if you leave it out. */
  height?: number;
  /** A faint wash of the line's colour under it. true if you leave it out. */
  area?: boolean;
  /** Draw every point. If you leave it out, they are drawn when there are 31 or fewer; the one under the pointer or the focus always is. */
  dots?: boolean;
  /**
   * Every number in a table under the chart, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the page some other way.
   */
  table?: boolean | string;
  /** What the chart says when there are no points. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /** The language of the numbers and dates. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A line through one value for each key, smoothed, with a faint area under it: how something rises and falls over the
 * hours of a day or the days of a month (from johnyagiz.dev's private stats page and GoAccess's Time Distribution). One
 * series in the accent, so no legend; the same scale, words, keys, tooltip and table as ColumnChart. Every point says
 * its number in words (a screen reader, and a tooltip under the pointer or the focus), and a table under the chart holds
 * every number. The points are a list named by `label` with one tab stop: ← → move along them, Home and End go to the ends.
 *
 * @category Visualizations
 */
export default function LineChart({
  data,
  label,
  valueLabel,
  keyLabel,
  keyName,
  valueName = 'Value',
  height = 160,
  area = true,
  dots,
  table = true,
  emptyLabel = 'Nothing to show',
  locale,
  className,
  id,
  style,
  ...restProps
}: LineChartProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const [moved, setMoved] = React.useState(0);
  const model = lineChartModel({ data, lang, focus: moved, valueLabel, keyLabel });
  const rootId = useFieldId(id, 'line-chart');
  const root = React.useRef<HTMLDivElement>(null);
  const follow = React.useRef(false);
  const n = data.length;

  React.useEffect(() => {
    if (!root.current || !n) return undefined;
    const pointer = columnChartPointer(root.current, { cls: 'line-chart', mark: 'line-chart-dot' });
    return () => pointer.detach();
  }, [n]);

  // After a key moved the tab stop, the focus follows it onto its point.
  React.useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    root.current?.querySelector<HTMLElement>('.line-chart-col[tabindex="0"]')?.focus();
  });

  const onKey = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches('.line-chart-col')) return;
    const at = [...(target.parentElement as HTMLElement).children].indexOf(target);
    const next = columnChartKey(e.key, at, n);
    if (next === null) return;
    e.preventDefault();
    follow.current = true;
    setMoved(next);
  };

  const vars = {
    ...style,
    '--line-chart-n': String(Math.max(1, n)),
    '--line-chart-gutter': `${model.gutter}ch`,
    '--line-chart-height': `${height}px`,
  } as React.CSSProperties;

  return (
    <div
      ref={ root }
      className={ classNames(className, 'line-chart', CONSTANT.CLASS_PREFIX) }
      id={ rootId }
      style={ vars }
      data-dots={ (dots ?? n <= LINE_CHART_DOTS) ? '' : undefined }
      { ...restProps }
    >
      { n ? (
        <>
          <div className="line-chart-plot">
            <div className="line-chart-grid" aria-hidden="true">
              { model.ticks.map((t) => (
                <span className="line-chart-gridline" key={ t.value } style={ { bottom: t.at } }><span className="line-chart-tick">{ t.text }</span></span>
              )) }
            </div>
            <svg className="line-chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              { area && model.paths.area ? <path className="line-chart-area" d={ model.paths.area } /> : null }
              <path className="line-chart-path" d={ model.paths.line } />
            </svg>
            <ol className="line-chart-cols" role="list" aria-label={ label } onKeyDown={ onKey }>
              { model.columns.map((c) => (
                <li className="line-chart-col" key={ c.key } data-key={ c.key } data-tip={ c.tip } tabIndex={ c.focus ? 0 : -1 }>
                  <span className="line-chart-dot" aria-hidden="true" style={ { bottom: c.height } } />
                  <span className="line-chart-say">{ c.say }</span>
                </li>
              )) }
            </ol>
          </div>
          <div className="line-chart-axis" aria-hidden="true">
            { model.axis.map((a) => (
              <span className="line-chart-label" key={ a.index } data-align={ a.align } style={ a.align === 'center' ? { left: `${((a.index + 0.5) / n) * 100}%` } : undefined }>{ a.text }</span>
            )) }
          </div>
          { table !== false ? (
            <details className="line-chart-table">
              <summary>{ typeof table === 'string' ? table : 'Show as a table' }</summary>
              <table className="line-chart-data table nurvus">
                <caption className="line-chart-say">{ label }</caption>
                <thead>
                  <tr><th scope="col">{ keyName ?? (columnChartDays(data) ? 'Day' : 'Name') }</th><th scope="col">{ valueName }</th></tr>
                </thead>
                <tbody>
                  { model.columns.map((c) => (
                    <tr key={ c.key }><th scope="row">{ c.short }</th><td>{ c.figure }</td></tr>
                  )) }
                </tbody>
              </table>
            </details>
          ) : null }
          <span className="line-chart-tip tooltip nurvus" data-open="false" data-placement="top" data-align="start" aria-hidden="true">
            <span className="tooltip-bubble" />
          </span>
        </>
      ) : (
        <p className="line-chart-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
