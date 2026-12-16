import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { weekStart } from '../components/Calendar/month';
import {
  heatmapFocus, heatmapKey, heatmapModel, heatmapMonths, heatmapPointer, heatmapPointerOf, heatmapRange,
  heatmapStepShade, heatmapStepWords, heatmapSteps, heatmapWeekdays, parseDay, todayOf, toYmd,
} from '../heatmap';
import '../components/Tooltip/Tooltip.scss';
import '../components/Heatmap/Heatmap.scss';

/** What falls on a day: a count (its shade), a tone (danger: one is overdue, a red ring) and its words. */
export interface HeatmapMark {
  /** How many things fall on the day: it picks the day's shade. */
  count: number;
  /** danger: one of them is overdue (a red ring). */
  tone?: 'neutral' | 'danger';
  /** What the count means, read after the day's name and shown in its tooltip ("3 runs due, 1 overdue"). */
  label?: string;
}

/** The words of the key under the months. */
export interface HeatmapLegend {
  /** A word for each shade, from none up ("None", "1", "2", "3–4", "5 or more", the default). */
  steps?: string[];
  /** The red ring ("Has one overdue"). Leave it out where nothing is ever overdue. */
  danger?: string;
  /** Today's ring. "Today" if you leave it out. */
  today?: string;
  /** The chosen day's dot. Not in the key unless you give its words. */
  selected?: string;
}

export interface HeatmapProps extends ElementProps {
  /** The first month on show, YYYY-MM (or a day in it): today's month if left out. */
  month?: string;
  /** How many months (3 if left out). */
  months?: number;
  /** What falls on each day, by YYYY-MM-DD. */
  marks?: Record<string, HeatmapMark>;
  /** How many a day needs for each shade, lowest first, up to four ([1, 2, 3, 5] if left out). */
  steps?: number[];
  /** Today, YYYY-MM-DD; the reader's own date if left out. */
  today?: string;
  /** The chosen day, YYYY-MM-DD. */
  value?: string | null;
  /** Called with the day someone chooses, YYYY-MM-DD. */
  onChange?: (day: string) => void;
  /** A key under the months, in these words; none without it. */
  legend?: HeatmapLegend;
  /** The words after each month's name, from its count: (n) => `${n} due`. */
  total?: (count: number, month: string) => string;
  /** What a day with nothing on it says after its date ("nothing due"). */
  emptyLabel?: string;
  /** Names of the months and days, and the first day of the week. */
  locale?: string;
}

type Root = NurvusElement<HTMLDivElement, HeatmapProps>;

/**
 * Months of days as small squares, each shaded by how many things fall on it. Same markup as the React Heatmap, and
 * the same pointer and tooltip (src/heatmap.ts). It keeps the focused day itself and the chosen one in `value`: a key
 * or a choice rebuilds it in place, and the focus (and, after a press, the tooltip) follows onto the day.
 */
export default function Heatmap(props: HeatmapProps = {}): Root {
  // The day moved to by the keys, kept between builds (the one tab stop).
  let moved: string | null = null;
  return updatable(({ month, months: count = 3, marks = {}, steps: given, today, value, onChange, legend, total, emptyLabel, locale, className, id, events, ...rest }: HeatmapProps) => {
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const now = parseDay(today) ?? todayOf();
    const firstDay = weekStart(lang);
    const steps = heatmapSteps(given);
    const months = heatmapMonths(month, count, now);
    const range = heatmapRange(months);
    const focus = heatmapFocus(moved, value, now, range);
    const model = heatmapModel({ months, marks, steps, now, chosen: parseDay(value), focus, lang, firstDay, emptyLabel });
    const heads = heatmapWeekdays(lang, firstDay);
    const words = legend ? (legend.steps && legend.steps.length ? legend.steps : heatmapStepWords(steps)) : [];
    const rootId = fieldId(id as string | undefined, 'heatmap');
    const cell = '[role="gridcell"][tabindex="0"]';

    // Moves the focused day (and chooses it), rebuilds, puts the focus back on the day, and after a press the tooltip.
    const go = (root: Root, day: string, how: { choose?: boolean; tip?: boolean }) => {
      moved = day;
      const next = root.update(how.choose ? { value: day } : {});
      next.querySelector<HTMLElement>(cell)?.focus();
      if (how.tip) heatmapPointerOf(next)?.show(day);
      if (how.choose) onChange?.(day);
    };

    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'heatmap', CONSTANT.CLASS_PREFIX),
      id: rootId,
      ...rest,
      events: {
        ...events,
        keydown: (event: KeyboardEvent, el: HTMLElement) => {
          const target = event.target as HTMLElement;
          if (target.matches('[role="gridcell"]')) {
            // From the day that has the focus (a screen reader or a script can put it on any day).
            const from = parseDay(target.dataset.day) ?? focus;
            const next = heatmapKey(event.key, event.shiftKey, from, firstDay, range);
            if (next) {
              event.preventDefault();
              if (next === 'choose') go(el as Root, toYmd(from), { choose: true });
              else if (next !== 'stay') go(el as Root, toYmd(next), {});
            }
          }
          if (events && events.keydown) events.keydown(event, el);
        },
      },
      tag: 'div',
      children: [
        {
          className: 'heatmap-months',
          children: model.map((m, i) => ({
            className: 'heatmap-month',
            'data-month': m.ymd,
            children: [
              {
                className: 'heatmap-head',
                'aria-hidden': 'true',
                children: [
                  { tag: 'span', className: 'heatmap-title', children: [{ tag: 'span', className: 'heatmap-long', children: m.long }, { tag: 'span', className: 'heatmap-short', children: m.short }] },
                  total ? { tag: 'span', className: 'heatmap-total', id: `${rootId}-total-${i}`, children: total(m.count, m.ymd) } : null,
                ],
              },
              {
                tag: 'table',
                className: 'heatmap-grid',
                role: 'grid',
                'aria-label': m.name,
                'aria-describedby': total ? `${rootId}-total-${i}` : undefined,
                children: [
                  { tag: 'thead', children: { tag: 'tr', children: heads.map((w) => ({ tag: 'th', scope: 'col', abbr: w.long, children: { tag: 'span', className: 'heatmap-weekday', children: w.narrow } })) } },
                  {
                    tag: 'tbody',
                    children: m.weeks.map((week) => ({
                      tag: 'tr',
                      children: week.map((day) => (day ? {
                        tag: 'td',
                        role: 'gridcell',
                        'data-day': day.ymd,
                        'data-step': String(day.shade),
                        'data-tone': day.danger ? 'danger' : undefined,
                        'data-tip': day.tip,
                        tabindex: day.focus ? '0' : '-1',
                        'aria-label': day.label,
                        'aria-selected': day.selected ? 'true' : undefined,
                        'aria-current': day.today ? 'date' : undefined,
                        children: { tag: 'span', className: 'heatmap-fill', 'aria-hidden': 'true' },
                      } : { tag: 'td' })),
                    })),
                  },
                ],
              },
            ],
          })),
        },
        // The key: each mark as the months draw it, then its word; hidden from a screen reader (each day says its own).
        legend ? {
          className: 'heatmap-legend',
          'aria-hidden': 'true',
          children: [
            ...words.slice(0, steps.length + 1).map((word, i) => ({ tag: 'span', className: 'heatmap-key', children: [{ tag: 'span', className: 'heatmap-swatch', 'data-step': String(heatmapStepShade(i, steps.length)) }, word] })),
            legend.danger ? { tag: 'span', className: 'heatmap-key', children: [{ tag: 'span', className: 'heatmap-swatch', 'data-ring': 'danger' }, legend.danger] } : null,
            { tag: 'span', className: 'heatmap-key', children: [{ tag: 'span', className: 'heatmap-swatch', 'data-ring': 'today' }, legend.today ?? 'Today'] },
            legend.selected ? { tag: 'span', className: 'heatmap-key', children: [{ tag: 'span', className: 'heatmap-swatch', 'data-dot': 'true' }, legend.selected] } : null,
          ],
        } : null,
        {
          tag: 'span',
          className: 'heatmap-tip tooltip nurvus',
          'data-open': 'false',
          'data-placement': 'top',
          'data-align': 'start',
          'aria-hidden': 'true',
          children: { tag: 'span', className: 'tooltip-bubble' },
        },
      ],
    }) as Root;

    // The pointer and the tooltip (src/heatmap.ts, the React Heatmap's too): a press chooses, and the tooltip stays over it.
    heatmapPointer(root, (day) => go(root, day, { choose: true, tip: true }));
    return root;
  }, props);
}
