import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { BarListDatum, BarListSort, barListModel, barListMore } from '../../barList';
import '../Link/Link.scss';
import '../Tag/Tag.scss';
import '../Button/Button.scss';
import './BarList.scss';

export type { BarListDatum, BarListSort } from '../../barList';

export interface BarListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The bars: a `label`, a `value` of 0 or more, and if you like an `href` for the name, a `badge` before it and a `tag` after it. */
  data: BarListDatum[];
  /** What the list shows, in a few words ("Where they came from"): it names the list for a screen reader. */
  label: string;
  /** The number at a bar's tip, written your way: (n) => `${n}%`. The number in the reader's language if you leave it out. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} visits`. What `format` writes if you leave it out. */
  valueLabel?: (value: number) => string;
  /** The value a whole bar stands for: 100 for shares in percent. The largest value if you leave it out. */
  max?: number;
  /** 'value' (the default): the largest first. 'none': the order you give, when it means something (a page's own order). */
  sort?: BarListSort;
  /** Show this many, and a "Show all" button for the rest. Every bar if you leave it out. */
  limit?: number;
  /** What the list says when there are no bars. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /** The language of the numbers. The browser's if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * Bars side by side in a list, each as long as its value with the number at its tip, the largest first: where people
 * came from, what they read, which countries (from johnyagiz.dev's private stats page). One series in the accent, so no
 * legend; bars 8 thick, square at the start and 4 round at the tip. Every number is written out, so nothing hides in a
 * tooltip or needs a table: a screen reader hears each name and its number in words. `limit` shows the first few and a
 * "Show all" button for the rest.
 *
 * @category Visualizations
 */
export default function BarList({
  data,
  label,
  format,
  valueLabel,
  max,
  sort = 'value',
  limit,
  emptyLabel = 'Nothing to show',
  locale,
  className,
  id,
  style,
  ...restProps
}: BarListProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const [open, setOpen] = React.useState(false);
  const model = barListModel({ data, lang, format, valueLabel, max, sort, limit, open });
  const rootId = useFieldId(id, 'bar-list');
  const Rows = model.ranked ? 'ol' : 'ul';
  const vars = { ...style, '--bar-list-gutter': `${model.gutter}ch` } as React.CSSProperties;

  return (
    <div className={ classNames(className, 'bar-list', CONSTANT.CLASS_PREFIX) } id={ rootId } style={ vars } { ...restProps }>
      { data.length ? (
        <>
          <Rows className="bar-list-rows" role="list" aria-label={ label } id={ `${rootId}-rows` }>
            { model.rows.map((r, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <li className="bar-list-row" key={ `${r.key}-${i}` } data-zero={ r.value > 0 ? undefined : 'true' } hidden={ r.folded || undefined }>
                <span className="bar-list-name">
                  { r.badge ? <span className="bar-list-badge tag nurvus" data-tone="neutral">{ r.badge }</span> : null }
                  { r.href ? <a className="bar-list-link link nurvus" href={ r.href }>{ r.label }</a> : r.label }
                  { r.tag ? <span className="bar-list-tag tag nurvus" data-tone="accent">{ r.tag }</span> : null }
                </span>
                <span className="bar-list-line">
                  <span className="bar-list-bar" aria-hidden="true" style={ { '--bar-list-share': String(r.share) } as React.CSSProperties } />
                  <span className="bar-list-value" aria-hidden={ r.say !== r.text ? 'true' : undefined }>{ r.text }</span>
                  { r.say !== r.text ? <span className="bar-list-say">{ r.say }</span> : null }
                </span>
              </li>
            )) }
          </Rows>
          { model.extra > 0 ? (
            <button
              type="button"
              className="bar-list-more button nurvus"
              data-size="small"
              data-type="ghost"
              data-flush=""
              aria-expanded={ open }
              aria-controls={ `${rootId}-rows` }
              onClick={ () => setOpen((was) => !was) }
            >
              { barListMore(data.length, open) }
            </button>
          ) : null }
        </>
      ) : (
        <p className="bar-list-empty">{ emptyLabel }</p>
      ) }
    </div>
  );
}
