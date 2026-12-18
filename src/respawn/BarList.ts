import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { BarListDatum, BarListSort, barListModel, barListMore } from '../barList';
import '../components/Link/Link.scss';
import '../components/Tag/Tag.scss';
import '../components/Button/Button.scss';
import '../components/BarList/BarList.scss';

export type { BarListDatum, BarListSort } from '../barList';

export interface BarListProps extends ElementProps {
  /** The bars: a `label`, a `value` of 0 or more, and if you like an `href` for the name, a `badge` before it and a `tag` after it. */
  data?: BarListDatum[];
  /** What the list shows, in a few words ("Where they came from"): it names the list for a screen reader. */
  label?: string;
  /** The number at a bar's tip, written your way: (n) => `${n}%`. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} visits`. */
  valueLabel?: (value: number) => string;
  /** The value a whole bar stands for (100 for shares in percent); the largest value if you leave it out. */
  max?: number;
  /** 'value' (the default), the largest first; 'none', the order you give. */
  sort?: BarListSort;
  /** Show this many, and a "Show all" button for the rest. */
  limit?: number;
  /** What the list says when there are no bars ("Nothing to show"). */
  emptyLabel?: string;
  /** The language of the numbers. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, BarListProps>;

/**
 * Bars in a list, each as long as its value with the number at its tip. Same markup as the React BarList (the rules in
 * src/barList.ts). "Show all" unfolds the rest in place, without a rebuild, and update() keeps it unfolded.
 */
export default function BarList(props: BarListProps = {}): Root {
  // Whether "Show all" was pressed, kept between builds.
  let open = false;
  return updatable(({
    data = [], label = '', format, valueLabel, max, sort = 'value', limit, emptyLabel = 'Nothing to show', locale,
    className, id, style, events, ...rest
  }: BarListProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const model = barListModel({ data, lang, format, valueLabel, max, sort, limit, open });
    const rootId = fieldId(id as string | undefined, 'bar-list');
    const vars = { '--bar-list-gutter': `${model.gutter}ch` };
    const css = typeof style === 'string'
      ? `${style}${style && !/;\s*$/.test(style) ? ';' : ''} ${Object.entries(vars).map(([k, v]) => `${k}: ${v};`).join(' ')}`
      : { ...(style || {}), ...vars };
    const cap = data.length - model.extra;

    return spawn<HTMLDivElement>({
      className: classNames(className, 'bar-list', CONSTANT.CLASS_PREFIX),
      id: rootId,
      style: css,
      ...rest,
      events,
      tag: 'div',
      children: data.length ? [
        {
          tag: model.ranked ? 'ol' : 'ul',
          className: 'bar-list-rows',
          role: 'list',
          'aria-label': label,
          id: `${rootId}-rows`,
          children: model.rows.map((r) => ({
            tag: 'li',
            className: 'bar-list-row',
            'data-zero': r.value > 0 ? undefined : 'true',
            hidden: r.folded || undefined,
            children: [
              {
                tag: 'span',
                className: 'bar-list-name',
                children: [
                  r.badge ? { tag: 'span', className: 'bar-list-badge tag nurvus', 'data-tone': 'neutral', children: r.badge } : null,
                  r.href ? { tag: 'a', className: 'bar-list-link link nurvus', href: r.href, children: r.label } : r.label,
                  r.tag ? { tag: 'span', className: 'bar-list-tag tag nurvus', 'data-tone': 'accent', children: r.tag } : null,
                ],
              },
              {
                tag: 'span',
                className: 'bar-list-line',
                children: [
                  { tag: 'span', className: 'bar-list-bar', 'aria-hidden': 'true', style: { '--bar-list-share': String(r.share) } },
                  { tag: 'span', className: 'bar-list-value', 'aria-hidden': r.say !== r.text ? 'true' : undefined, children: r.text },
                  r.say !== r.text ? { tag: 'span', className: 'bar-list-say', children: r.say } : null,
                ],
              },
            ],
          })),
        },
        model.extra > 0 ? {
          tag: 'button',
          type: 'button',
          className: 'bar-list-more button nurvus',
          'data-size': 'small',
          'data-type': 'ghost',
          'data-flush': '',
          'aria-expanded': open,
          'aria-controls': `${rootId}-rows`,
          events: {
            // Unfold or fold in place: the rows past the limit, the button's words and state.
            click: (_event: Event, button: HTMLElement) => {
              open = !open;
              const rows = [...(button.previousElementSibling as HTMLElement).children] as HTMLElement[];
              rows.forEach((row, i) => { if (i >= cap) row.hidden = !open; });
              button.setAttribute('aria-expanded', String(open));
              button.textContent = barListMore(data.length, open);
            },
          },
          children: barListMore(data.length, open),
        } : null,
      ] : { tag: 'p', className: 'bar-list-empty', children: emptyLabel },
    }) as Root;
  }, props);
}
