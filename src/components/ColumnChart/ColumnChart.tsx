import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import {
  ColumnChartDatum, ColumnChartKeyForm, columnChartDays, columnChartKey, columnChartModel, columnChartPointer,
} from '../../columnChart';
import '../Tooltip/Tooltip.scss';
import '../Table/Table.scss';
import './ColumnChart.scss';

export type { ColumnChartDatum, ColumnChartKeyForm } from '../../columnChart';

export interface ColumnChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The columns, in order: a key (a day as YYYY-MM-DD, or any name) and a value of 0 or more. */
  data: ColumnChartDatum[];
  /** What the chart shows, in a few words ("People per day"): it names the columns and the table. */
  label: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} people`. The number alone if you leave it out. */
  valueLabel?: (value: number) => string;
  /**
   * A key in words, by where it goes: 'axis' under a column, 'short' in the tooltip and the table, 'full' to a screen
   * reader. Days (YYYY-MM-DD) are written as dates in the reader's language if you leave it out; other keys as they are.
   */
  keyLabel?: (key: string, form: ColumnChartKeyForm) => string;
  /** The table's first column heading. "Day" when the keys are days, "Name" if not. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /** How tall the columns can grow, in pixels. 160 if you leave it out. */
  height?: number;
  /**
   * Every number in a table under the chart, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the page some other way.
   */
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
  /** What the chart says when there are no columns. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /** The language of the numbers and dates. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * Columns from a baseline, one for each key, as tall as its value: how many each day, a month or three at a glance
 * ("People per day"). One series in the accent, so no legend; columns at most
 * 24 wide, 4 round at the top, square on the baseline, 2 apart; hairline lines at whole numbers, a few labels under the
 * columns. Every column says its number in words (a screen reader, and a tooltip under the pointer or the focus), and
 * a table under the chart holds every number, so the tooltip only adds. The columns are a list named by `label` with one
 * tab stop: ← → move along them, Home and End go to the ends.
 *
 * @category Visualizations
 */
export default function ColumnChart({
  data,
  label,
  valueLabel,
  keyLabel,
  keyName,
  valueName = 'Value',
  height = 160,
  table = true,
  tooltip = 'point',
  tooltipVariant = 'inverse',
  emptyLabel = 'Nothing to show',
  locale,
  className,
  id,
  style,
  ...restProps
}: ColumnChartProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const [moved, setMoved] = React.useState(0);
  const model = columnChartModel({ data, lang, focus: moved, valueLabel, keyLabel });
  const rootId = useFieldId(id, 'column-chart');
  const root = React.useRef<HTMLDivElement>(null);
  const follow = React.useRef(false);
  const n = data.length;

  React.useEffect(() => {
    if (!root.current || !n) return undefined;
    const pointer = columnChartPointer(root.current);
    return () => pointer.detach();
  }, [n]);

  // After a key moved the tab stop, the focus follows it onto its column.
  React.useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    root.current?.querySelector<HTMLElement>('.column-chart-col[tabindex="0"]')?.focus();
  });

  const onKey = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches('.column-chart-col')) return;
    const at = [...(target.parentElement as HTMLElement).children].indexOf(target);
    const next = columnChartKey(e.key, at, n);
    if (next === null) return;
    e.preventDefault();
    follow.current = true;
    setMoved(next);
  };

  const vars = {
    ...style,
    '--column-chart-n': String(Math.max(1, n)),
    '--column-chart-gutter': `${model.gutter}ch`,
    '--column-chart-height': `${height}px`,
  } as React.CSSProperties;

  return (
    <div ref={ root } className={ classNames(className, 'column-chart', CONSTANT.CLASS_PREFIX) } id={ rootId } style={ vars } data-tooltip={ tooltip === 'pointer' ? 'pointer' : undefined } data-tooltip-variant={ tooltipVariant === 'surface' ? 'surface' : undefined } { ...restProps }>
      { n ? (
        <>
          <div className="column-chart-plot">
            <div className="column-chart-lines" aria-hidden="true">
              { model.ticks.map((t) => (
                <span className="column-chart-line" key={ t.value } style={ { bottom: t.at } }><span className="column-chart-tick">{ t.text }</span></span>
              )) }
            </div>
            <ol className="column-chart-cols" role="list" aria-label={ label } onKeyDown={ onKey }>
              { model.columns.map((c) => (
                <li className="column-chart-col" key={ c.key } data-key={ c.key } data-tip={ c.tip } data-zero={ c.value ? undefined : 'true' } tabIndex={ c.focus ? 0 : -1 }>
                  <span className="column-chart-bar" aria-hidden="true" style={ { height: c.height } } />
                  <span className="column-chart-say">{ c.say }</span>
                </li>
              )) }
            </ol>
          </div>
          <div className="column-chart-axis" aria-hidden="true">
            { model.axis.map((a) => (
              <span className="column-chart-label" key={ a.index } data-align={ a.align } style={ a.align === 'center' ? { left: `${((a.index + 0.5) / n) * 100}%` } : undefined }>{ a.text }</span>
            )) }
          </div>
          { table !== false ? (
            <details className="column-chart-table">
              <summary>{ typeof table === 'string' ? table : 'Show as a table' }</summary>
              <table className="column-chart-data table nurvus">
                <caption className="column-chart-say">{ label }</caption>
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
          <span className="column-chart-tip tooltip nurvus" data-open="false" data-placement="top" data-align="start" aria-hidden="true">
            <span className="tooltip-bubble" />
          </span>
        </>
      ) : (
        <p className="column-chart-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
