import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import {
  RADAR_CHART, RADAR_CHART_VIEWBOX, RadarChartDatum, RadarChartHighlight, radarChartAt, radarChartModel, radarChartClear, radarChartCss, radarChartOutVar, radarChartPolygon, radarChartUnit,
} from '../../radarChart';
import '../Table/Table.scss';
import './RadarChart.scss';

export type { RadarChartDatum, RadarChartHighlight } from '../../radarChart';

export interface RadarChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The axes, clockwise from the top: a `label` and a `value` each (0 to `max`). Three or more make a shape. */
  data: RadarChartDatum[];
  /** What the chart shows, in a few words ("Skills"): it names the points' list and the table. */
  label: string;
  /** The value the outer ring stands for: a value past it is drawn on the ring, its number still its own. 100 if you leave it out. */
  max?: number;
  /** How many rings, evenly apart, the outer one included. 4 if you leave it out: a quarter, a half, three quarters, the whole. */
  rings?: number;
  /** 'max' (the default): the highest point stands out, its dot bigger in the warning colour and its label bold with a star. 'none': no point does. */
  highlight?: RadarChartHighlight;
  /** The number, written your way, in the table: (n) => `${n}%`. The number in the reader's language if you leave it out. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} out of 100`. What `format` writes if you leave it out. */
  valueLabel?: (value: number) => string;
  /** How wide the chart grows, in pixels (it shrinks to fit a narrower column). 480 if you leave it out. */
  size?: number;
  /**
   * Every number in a table under the chart, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the page some other way.
   */
  table?: boolean | string;
  /** The table's first column heading. "Name" if you leave it out. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /** What the chart says when there are no axes. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /**
   * What a screen reader hears after the highest point's value, punctuation and all: ", the highest" if you leave it
   * out. In the page's language: '（最高）' in Japanese, ', en yüksek' in Turkish.
   */
  highestLabel?: string;
  /** The language of the numbers. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * Several scores of one thing, each on its own axis out from the middle, joined into a shape: skills, a product's
 * strengths, how a plan meets each goal (John's site's skills radar). Evenly spaced rings (a quarter of `max` apart
 * unless `rings` says); the shape in the theme's chart-1 over chart-area; the highest point's dot bigger, in the warning
 * colour, its label bold with a star. The labels are the caption size at any width, read away from the middle. A screen
 * reader hears each axis and its value in a list named by `label`, the highest one said so, and a table under the chart
 * holds every number.
 *
 * @category Visualizations
 */
export default function RadarChart({
  data,
  label,
  max = 100,
  rings = 4,
  highlight = 'max',
  format,
  valueLabel,
  size = 480,
  table = true,
  keyName = 'Name',
  valueName = 'Value',
  emptyLabel = 'Nothing to show',
  highestLabel = ', the highest',
  locale,
  className,
  id,
  style,
  ...restProps
}: RadarChartProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const model = radarChartModel({ data, lang, max, rings, highlight, format, valueLabel, highestLabel });
  const rootId = useFieldId(id, 'radar-chart');
  const n = model.points.length;
  // The slanted labels that move out on a small chart, clear of the one level with the middle (radarChartClear).
  const moved = new Set(radarChartClear(model.points).outs.map((o) => o.point));
  // The sizes are src/radarChart.ts's, so React Native draws the same (20 Dec 2026); the plot's width as big as its
  // labels let it be, and how far the labels move out, worked out in CSS from the figure's width (radarChartCss).
  const vars = {
    ...style,
    '--radar-chart-size': `${size}px`,
    ...radarChartCss(model.points),
    '--radar-chart-dot': `${RADAR_CHART.dot}px`,
    '--radar-chart-peak': `${RADAR_CHART.peak}px`,
    '--radar-chart-glow': `${RADAR_CHART.glow}px`,
  } as React.CSSProperties;
  const at = (x: number, y: number) => ({ '--radar-chart-x': `${radarChartAt(x)}%`, '--radar-chart-y': `${radarChartAt(y)}%` }) as React.CSSProperties;
  // A moved label's move, from the chart's own variable for it.
  const out = (i: number) => (moved.has(i) ? { '--radar-chart-out': `var(${radarChartOutVar(i)})` } as React.CSSProperties : null);

  return (
    <div className={ classNames(className, 'radar-chart', CONSTANT.CLASS_PREFIX) } id={ rootId } style={ vars } { ...restProps }>
      { n ? (
        <>
          <div className="radar-chart-figure">
            <div className="radar-chart-plot">
              <svg className="radar-chart-svg" viewBox={ RADAR_CHART_VIEWBOX } aria-hidden="true" focusable="false">
                { model.rings.map((r) => (n > 2 ? (
                  <polygon
                    className="radar-chart-ring"
                    key={ r }
                    points={ radarChartPolygon(model.points.map((p) => ({ x: p.axisX * r, y: p.axisY * r }))) }
                    strokeOpacity={ RADAR_CHART.ringOpacity }
                  />
                ) : (
                  <circle className="radar-chart-ring" key={ r } cx={ 0 } cy={ 0 } r={ radarChartUnit(r) } strokeOpacity={ RADAR_CHART.ringOpacity } />
                ))) }
                { model.points.map((p, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <line className="radar-chart-axis" key={ `${p.key}-${i}` } x1={ 0 } y1={ 0 } x2={ radarChartUnit(p.axisX) } y2={ radarChartUnit(p.axisY) } strokeOpacity={ RADAR_CHART.axisOpacity } />
                )) }
                <polygon
                  className="radar-chart-shape"
                  points={ radarChartPolygon(model.points) }
                  fillOpacity={ RADAR_CHART.fillOpacity }
                  strokeWidth={ RADAR_CHART.stroke }
                />
              </svg>
              { model.points.map((p, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <span className="radar-chart-dot" key={ `${p.key}-${i}` } data-peak={ p.peak ? '' : undefined } aria-hidden="true" style={ at(p.x, p.y) } />
              )) }
              { model.points.map((p, i) => (
                <span
                  className="radar-chart-label"
                  // eslint-disable-next-line react/no-array-index-key
                  key={ `${p.key}-${i}` }
                  data-align={ p.align }
                  data-place={ p.place }
                  data-peak={ p.peak ? '' : undefined }
                  aria-hidden="true"
                  style={ { ...at(p.labelX, p.labelY), ...out(i) } }
                >
                  { p.label }
                  { p.peak ? <span className="radar-chart-star">{ ' \u2605' }</span> : null }
                </span>
              )) }
            </div>
            <ol className="radar-chart-points" role="list" aria-label={ label }>
              { model.points.map((p, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <li className="radar-chart-point" key={ `${p.key}-${i}` }>{ p.say }</li>
              )) }
            </ol>
          </div>
          { table !== false ? (
            <details className="radar-chart-table">
              <summary>{ typeof table === 'string' ? table : 'Show as a table' }</summary>
              <table className="radar-chart-data table nurvus">
                <caption className="radar-chart-say">{ label }</caption>
                <thead>
                  <tr><th scope="col">{ keyName }</th><th scope="col">{ valueName }</th></tr>
                </thead>
                <tbody>
                  { model.points.map((p, i) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <tr key={ `${p.key}-${i}` } data-peak={ p.peak ? '' : undefined }>
                      <th scope="row">
                        { p.label }
                        { p.peak ? <span className="radar-chart-star" aria-hidden="true">{ ' \u2605' }</span> : null }
                        { p.peak ? <span className="radar-chart-say">{ highestLabel }</span> : null }
                      </th>
                      <td>{ p.text }</td>
                    </tr>
                  )) }
                </tbody>
              </table>
            </details>
          ) : null }
        </>
      ) : (
        <p className="radar-chart-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
