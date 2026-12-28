import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { WorldMapDatum, WorldMapShapes, worldMapModel, worldMapPointer } from '../worldMap';
import { worldMap } from '../worldMapShapes';
import '../components/Tooltip/Tooltip.scss';
import '../components/Table/Table.scss';
import '../components/WorldMap/WorldMap.scss';

export type { WorldMapDatum, WorldMapShapes, WorldMapShape } from '../worldMap';

export interface WorldMapProps extends ElementProps {
  /** The places with a number: a `code` (ISO 3166-1, two letters: "US", "JP") and a `value` of 0 or more. */
  data?: WorldMapDatum[];
  /** What the map shows, in a few words ("Visits by country"): it names the places and the table. */
  label?: string;
  /** A value in words, for the tooltip and a screen reader: (n) => `${n} visits`. */
  valueLabel?: (value: number) => string;
  /** A step in words, for the key: (from, to) => `${from}–${to} visits`; `to` is null for the last. */
  rangeLabel?: (from: number, to: number | null) => string;
  /** A place's name your way: it gets the code and the name in the reader's language. */
  nameLabel?: (code: string, name: string) => string;
  /** Where each of the five steps starts ([1, 2, 4, 8, 16]). */
  steps?: number[];
  /** The key under the map; false leaves it out. */
  legend?: boolean;
  /** What the key calls a dot ("A small country"). */
  dotLabel?: string;
  /** The table's first column heading ("Country"). */
  keyName?: string;
  /** The table's second column heading ("Value"). */
  valueName?: string;
  /** The table under the map, behind these words ("Show as a table"); false leaves it out. */
  table?: boolean | string;
  /** What the map says under it when no place has a number ("Nothing to show"). */
  emptyLabel?: string;
  /** The language of the numbers and the places' names. */
  locale?: string;
  /** Another map in the same form. The world if you leave it out. */
  map?: WorldMapShapes;
}

type Root = NurvusElement<HTMLDivElement, WorldMapProps>;

const SVG = 'http://www.w3.org/2000/svg';

/**
 * The world's countries, each shaded by its number. Same markup as the React WorldMap, and the same pointer, tooltip
 * and keys (src/worldMap.ts).
 */
export default function WorldMap(props: WorldMapProps = {}): Root {
  return updatable(({
    data = [], label = '', valueLabel, rangeLabel, nameLabel, steps, legend = true, dotLabel = 'A small country',
    keyName = 'Country', valueName = 'Value', table = true, emptyLabel = 'Nothing to show', locale, map = worldMap,
    className, id, ...rest
  }: WorldMapProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const model = worldMapModel({ data, map, lang, steps, valueLabel, rangeLabel, nameLabel });
    const n = model.places.length;
    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'world-map', CONSTANT.CLASS_PREFIX),
      id: fieldId(id as string | undefined, 'world-map'),
      ...rest,
      tag: 'div',
      children: [
        {
          className: 'world-map-plot',
          children: [
            {
              tag: 'svg',
              namespace: SVG,
              className: 'world-map-svg',
              viewBox: `0 0 ${map.width} ${map.height}`,
              'aria-hidden': 'true',
              focusable: 'false',
              children: [
                { tag: 'path', namespace: SVG, className: 'world-map-land', d: model.land },
                ...model.places.filter((p) => p.path).map((p) => ({ tag: 'path', namespace: SVG, className: 'world-map-area', 'data-code': p.code, 'data-step': String(p.step), d: p.path })),
                { tag: 'path', namespace: SVG, className: 'world-map-ring' },
                ...model.places.filter((p) => !p.path).map((p) => ({ tag: 'circle', namespace: SVG, className: 'world-map-dot', 'data-code': p.code, 'data-step': String(p.step), cx: String(p.x), cy: String(p.y), r: String(map.width / 192) })),
              ],
            },
            n ? {
              tag: 'ol',
              className: 'world-map-places',
              role: 'list',
              'aria-label': label,
              children: model.places.map((p) => ({
                tag: 'li',
                className: 'world-map-place',
                'data-code': p.code,
                'data-tip': p.tip,
                tabindex: p.focus ? '0' : '-1',
                style: { left: p.left, top: p.top },
                children: { tag: 'span', className: 'world-map-say', children: p.say },
              })),
            } : null,
          ],
        },
        ...(n || model.missing.length ? [
          legend ? {
            tag: 'ul',
            className: 'world-map-legend',
            role: 'list',
            'aria-label': 'Colours',
            children: [
              ...model.key.map((k) => ({ tag: 'li', className: 'world-map-key', children: [{ tag: 'span', className: 'world-map-swatch', 'data-step': String(k.step), 'aria-hidden': 'true' }, k.text] })),
              model.dots ? { tag: 'li', className: 'world-map-key', children: [{ tag: 'span', className: 'world-map-swatch', 'data-dot': '', 'aria-hidden': 'true' }, dotLabel] } : null,
            ],
          } : null,
          model.missing.length ? { tag: 'p', className: 'world-map-missing', children: `Not on the map: ${model.missing.map((m) => m.name).join(', ')}` } : null,
          table !== false ? {
            tag: 'details',
            className: 'world-map-table',
            children: [
              { tag: 'summary', children: typeof table === 'string' ? table : 'Show as a table' },
              {
                tag: 'table',
                className: 'world-map-data table nurvus',
                children: [
                  { tag: 'caption', className: 'world-map-say', children: label },
                  { tag: 'thead', children: { tag: 'tr', children: [{ tag: 'th', scope: 'col', children: keyName }, { tag: 'th', scope: 'col', children: valueName }, { tag: 'th', scope: 'col', children: 'Share' }] } },
                  { tag: 'tbody', children: [...model.places, ...model.missing].map((p) => ({ tag: 'tr', children: [{ tag: 'th', scope: 'row', children: p.name }, { tag: 'td', children: p.figure }, { tag: 'td', children: p.share }] })) },
                ],
              },
            ],
          } : null,
          {
            tag: 'span',
            className: 'world-map-tip tooltip nurvus',
            'data-open': 'false',
            'data-placement': 'top',
            'data-align': 'start',
            'aria-hidden': 'true',
            children: { tag: 'span', className: 'tooltip-bubble' },
          },
        ] : [{ tag: 'p', className: 'world-map-empty', children: emptyLabel }]),
      ],
    }) as Root;

    if (n) worldMapPointer(root);
    return root;
  }, props);
}
