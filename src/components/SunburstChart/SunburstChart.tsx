import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { SunburstChartDatum, SunburstChartSort, sunburstChartModel, sunburstChartPointer } from '../../sunburstChart';
import '../Table/Table.scss';
import './SunburstChart.scss';

export type { SunburstChartDatum, SunburstChartSort } from '../../sunburstChart';

export interface SunburstChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * The inner ring, each with its parts outward: a `name`, and a `value` (a leaf) or `children` (a branch, as big as its
   * children together). `muted: true` draws a branch in plain light grey: what is left out, or "Other".
   */
  data: SunburstChartDatum[];
  /** What the chart shows, in a few words ("What a 3-part app downloads"): it names the arcs' list and the table. */
  label: string;
  /** The number, written your way: (n) => `${(n / 1024).toFixed(1)} KB`. The number in the reader's language if you leave it out. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} kilobytes`. What `format` writes if you leave it out. */
  valueLabel?: (value: number) => string;
  /** A few words over the number in the middle while nothing is pointed at ("Downloaded"). */
  centerLabel?: string;
  /** 'value' (the default): each ring's largest first. 'none': the order you give, when it means something. */
  sort?: SunburstChartSort;
  /** How wide the chart is, in pixels (it shrinks to fit a narrower column). 280 if you leave it out. */
  size?: number;
  /** The inner ring named, with its colours and numbers, beside the chart. true if you leave it out. */
  legend?: boolean;
  /**
   * Every number in a table under the chart, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the page some other way.
   */
  table?: boolean | string;
  /** The table's first column heading. "Name" if you leave it out. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /** What the chart says when there is nothing to draw. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /** The language of the numbers. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A whole and its parts, in rings: the whole in the middle, its parts round it, their parts in the next ring out (the
 * bundle analyzers' sunburst). The inner ring's branches take the theme's chart colours, and each branch's outer rings
 * a lighter tint of it; a muted branch (what is left out, "Other") is plain light grey. Pointing at an arc, or focusing it, writes its
 * name, value and share in the middle and dims the rest. The arcs are a list named by `label` with one tab stop: ← →
 * move along them, Home and End go to the ends. A legend names the inner ring with its numbers, and a table under the
 * chart holds every number.
 *
 * @category Visualizations
 */
export default function SunburstChart({
  data,
  label,
  format,
  valueLabel,
  centerLabel,
  sort = 'value',
  size = 280,
  legend = true,
  table = true,
  keyName = 'Name',
  valueName = 'Value',
  emptyLabel = 'Nothing to show',
  locale,
  className,
  id,
  style,
  ...restProps
}: SunburstChartProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const model = sunburstChartModel({ data, lang, format, valueLabel, sort, centerLabel, size });
  const rootId = useFieldId(id, 'sunburst-chart');
  const root = React.useRef<HTMLDivElement>(null);
  const n = model.arcs.length;

  React.useEffect(() => {
    if (!root.current || !n) return undefined;
    const pointer = sunburstChartPointer(root.current);
    return () => pointer.detach();
  }, [n]);

  const vars = { ...style, '--sunburst-chart-size': `${size}px`, '--sunburst-chart-hole': `${model.hole}%` } as React.CSSProperties;

  return (
    <div ref={ root } className={ classNames(className, 'sunburst-chart', CONSTANT.CLASS_PREFIX) } id={ rootId } style={ vars } { ...restProps }>
      { n ? (
        <>
          <div className="sunburst-chart-figure">
            <svg className="sunburst-chart-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
              { model.arcs.map((a) => (
                <path
                  className="sunburst-chart-arc"
                  key={ a.path }
                  data-path={ a.path }
                  data-depth={ a.depth }
                  data-series={ a.series || undefined }
                  data-muted={ a.series ? undefined : '' }
                  d={ a.d }
                />
              )) }
            </svg>
            <div className="sunburst-chart-middle" aria-hidden="true">
              <span className="sunburst-chart-name" data-rest={ model.rest.name }>{ model.rest.name }</span>
              <span className="sunburst-chart-value" data-rest={ model.rest.value }>{ model.rest.value }</span>
              <span className="sunburst-chart-share" data-rest={ model.rest.share }>{ model.rest.share }</span>
            </div>
            <ol className="sunburst-chart-parts" role="list" aria-label={ label }>
              { model.arcs.map((a, i) => (
                <li
                  className="sunburst-chart-part"
                  key={ a.path }
                  data-path={ a.path }
                  data-name={ a.name }
                  data-text={ a.text }
                  data-share={ a.share }
                  tabIndex={ i === 0 ? 0 : -1 }
                >
                  { a.say }
                </li>
              )) }
            </ol>
          </div>
          { legend ? (
            <ul className="sunburst-chart-legend">
              { model.legend.map((k) => (
                <li key={ k.path }>
                  <span className="sunburst-chart-key" data-series={ k.series || undefined } data-muted={ k.series ? undefined : '' } aria-hidden="true" />
                  <span className="sunburst-chart-key-name">{ k.name }</span>
                  <span className="sunburst-chart-key-value">{ k.text }</span>
                </li>
              )) }
            </ul>
          ) : null }
          { table !== false ? (
            <details className="sunburst-chart-table">
              <summary>{ typeof table === 'string' ? table : 'Show as a table' }</summary>
              <table className="sunburst-chart-data table nurvus">
                <caption className="sunburst-chart-say">{ label }</caption>
                <thead>
                  <tr>
                    <th scope="col">{ keyName }</th>
                    <th scope="col">{ valueName }</th>
                    <th scope="col">Share</th>
                  </tr>
                </thead>
                <tbody>
                  { model.rows.map((r) => (
                    <tr key={ r.path } data-depth={ r.depth }>
                      <th scope="row" style={ { '--sunburst-chart-depth': String(r.depth - 1) } as React.CSSProperties }>
                        { r.branch.length ? <span className="sunburst-chart-say">{ `${r.branch.join(', ')}, ` }</span> : null }
                        { r.name }
                      </th>
                      <td>{ r.text }</td>
                      <td>{ r.percent }</td>
                    </tr>
                  )) }
                </tbody>
              </table>
            </details>
          ) : null }
        </>
      ) : (
        <p className="sunburst-chart-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
