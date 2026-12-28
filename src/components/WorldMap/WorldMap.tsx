import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { WorldMapDatum, WorldMapShapes, worldMapModel, worldMapPointer } from '../../worldMap';
import { worldMap } from '../../worldMapShapes';
import '../Tooltip/Tooltip.scss';
import '../Table/Table.scss';
import './WorldMap.scss';

export type { WorldMapDatum, WorldMapShapes, WorldMapShape } from '../../worldMap';

export interface WorldMapProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The places with a number: a `code` (ISO 3166-1, two letters: "US", "JP") and a `value` of 0 or more. */
  data: WorldMapDatum[];
  /** What the map shows, in a few words ("Visits by country"): it names the places and the table. */
  label: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} visits`. The number alone if you leave it out. */
  valueLabel?: (value: number) => string;
  /** A step in words, for the key: (from, to) => `${from}–${to} visits`; `to` is null for the last ("16+"). The numbers alone if you leave it out. */
  rangeLabel?: (from: number, to: number | null) => string;
  /** A place's name your way: it gets the code and the name in the reader's language. */
  nameLabel?: (code: string, name: string) => string;
  /** Where each of the five steps starts: [1, 2, 4, 8, 16]. Worked out from the largest value if you leave it out. */
  steps?: number[];
  /** The key under the map, naming the steps. false leaves it out. */
  legend?: boolean;
  /** What the key calls a dot ("A small country"). */
  dotLabel?: string;
  /** The table's first column heading. "Country" if you leave it out. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /**
   * Every number in a table under the map, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the page some other way.
   */
  table?: boolean | string;
  /** What the map says under it when no place has a number. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /** The language of the numbers and the places' names. The browser's if you leave it out. */
  locale?: string;
  /** Another map in the same form (a size, a shape for each code, dots). The world if you leave it out. */
  map?: WorldMapShapes;
  /** Custom class name. */
  className?: string;
}

/**
 * The world's countries, each shaded by its number: where visitors came from, where orders go. One hue in five steps,
 * further from the ground the more a place has (darker in a light theme, brighter in a dark one); a place with nothing
 * stays grey, and a country too small to see gets a dot. A key under the map names the steps. Every lit place says its
 * number in words (a screen reader, and a tooltip under the pointer or the focus), and a table under the map holds
 * every number, so colour and the tooltip only add. The places are a list named by `label` with one tab stop: ← →
 * move along them from the largest down, Home and End go to the ends.
 *
 * @category Visualizations
 */
export default function WorldMap({
  data,
  label,
  valueLabel,
  rangeLabel,
  nameLabel,
  steps,
  legend = true,
  dotLabel = 'A small country',
  keyName = 'Country',
  valueName = 'Value',
  table = true,
  emptyLabel = 'Nothing to show',
  locale,
  map = worldMap,
  className,
  id,
  ...restProps
}: WorldMapProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const model = worldMapModel({ data, map, lang, steps, valueLabel, rangeLabel, nameLabel });
  const rootId = useFieldId(id, 'world-map');
  const root = React.useRef<HTMLDivElement>(null);
  const n = model.places.length;

  React.useEffect(() => {
    if (!root.current || !n) return undefined;
    const pointer = worldMapPointer(root.current);
    return () => pointer.detach();
  }, [n]);

  return (
    <div ref={ root } className={ classNames(className, 'world-map', CONSTANT.CLASS_PREFIX) } id={ rootId } { ...restProps }>
      <div className="world-map-plot">
        <svg className="world-map-svg" viewBox={ `0 0 ${map.width} ${map.height}` } aria-hidden="true" focusable="false">
          <path className="world-map-land" d={ model.land } />
          { model.places.map((p) => (p.path
            ? <path className="world-map-area" key={ p.code } data-code={ p.code } data-step={ p.step } d={ p.path } />
            : null)) }
          <path className="world-map-ring" />
          { model.places.map((p) => (p.path
            ? null
            : <circle className="world-map-dot" key={ p.code } data-code={ p.code } data-step={ p.step } cx={ p.x } cy={ p.y } r={ map.width / 192 } />)) }
        </svg>
        { n ? (
          <ol className="world-map-places" role="list" aria-label={ label }>
            { model.places.map((p) => (
              <li className="world-map-place" key={ p.code } data-code={ p.code } data-tip={ p.tip } tabIndex={ p.focus ? 0 : -1 } style={ { left: p.left, top: p.top } }>
                <span className="world-map-say">{ p.say }</span>
              </li>
            )) }
          </ol>
        ) : null }
      </div>
      { n || model.missing.length ? (
        <>
          { legend ? (
            <ul className="world-map-legend" role="list" aria-label="Colours">
              { model.key.map((k) => (
                <li className="world-map-key" key={ k.step }><span className="world-map-swatch" data-step={ k.step } aria-hidden="true" />{ k.text }</li>
              )) }
              { model.dots ? <li className="world-map-key"><span className="world-map-swatch" data-dot="" aria-hidden="true" />{ dotLabel }</li> : null }
            </ul>
          ) : null }
          { model.missing.length ? (
            <p className="world-map-missing">Not on the map: { model.missing.map((m) => m.name).join(', ') }</p>
          ) : null }
          { table !== false ? (
            <details className="world-map-table">
              <summary>{ typeof table === 'string' ? table : 'Show as a table' }</summary>
              <table className="world-map-data table nurvus">
                <caption className="world-map-say">{ label }</caption>
                <thead>
                  <tr><th scope="col">{ keyName }</th><th scope="col">{ valueName }</th><th scope="col">Share</th></tr>
                </thead>
                <tbody>
                  { [...model.places, ...model.missing].map((p) => (
                    <tr key={ p.code }><th scope="row">{ p.name }</th><td>{ p.figure }</td><td>{ p.share }</td></tr>
                  )) }
                </tbody>
              </table>
            </details>
          ) : null }
          <span className="world-map-tip tooltip nurvus" data-open="false" data-placement="top" data-align="start" aria-hidden="true">
            <span className="tooltip-bubble" />
          </span>
        </>
      ) : (
        <p className="world-map-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
