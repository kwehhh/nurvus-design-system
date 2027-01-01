import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import Badge from './Badge';
import Button from './Button';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import {
  Day, dayForKey, dayLabel, firstOf, formatDay, monthShown, monthsFrom, monthsLabel, monthsOf, parseDay, sameDay, sameMonth, stepFrom, toYmd, todayOf,
  turnsMonths, viewAfter, viewFits, weekStart, weekdays, weeksOf,
} from '../components/Calendar/month';
import '../components/Calendar/Calendar.scss';

export interface CalendarMark {
  /** How many things fall on the day: shown in a Badge under its number. */
  count: number;
  /** neutral: a quiet count. danger: one of them is overdue, its day passed with nothing done on it yet. */
  tone?: 'neutral' | 'danger';
  /** What the count means, read after the day's name ("2 runs due", "2 runs due, 1 overdue"). */
  label?: string;
}

/** The words of the key under the grid (today and the chosen day have the calendar's own unless you give them). */
export interface CalendarLegend {
  /** A quiet count: what the number counts ("Due"). */
  count: string;
  /** A red count: one of them overdue ("Overdue"). Leave it out where nothing is ever overdue. */
  danger?: string;
  /** Today's filled day. "Today" if you leave it out. */
  today?: string;
  /** The chosen day. "Selected" if you leave it out. */
  selected?: string;
}

export interface CalendarProps extends ElementProps {
  /** The chosen day, YYYY-MM-DD. */
  value?: string | null;
  /** Called with the day someone chooses, YYYY-MM-DD. */
  onChange?: (day: string) => void;
  /** What falls on each day, by YYYY-MM-DD. */
  marks?: Record<string, CalendarMark>;
  /**
   * auto (the default): the month wherever seven days of 44 fit (the calendar at least 309 wide, measured once it is on
   * the page), else the week. month: the weeks the month touches (four to six), at any width; week: the focused day's
   * week. (Spelled out: a Respawn type file imports nothing from the React side.)
   */
  view?: 'month' | 'week' | 'auto';
  /**
   * How many months are drawn side by side: 1 (the default), 2 or 3, the month it opens on first, then the next one or
   * two. Each has its name over its own grid; one name for them all ("January – March 2027") and the one pair of
   * buttons sit over them, and turn them a month at a time. They share the width in equal columns and wrap onto the
   * next line where a month would be under seven days of 44 (309). The week view draws its one week whatever this is.
   */
  months?: 1 | 2 | 3;
  /**
   * The focused day (or its month), YYYY-MM-DD or YYYY-MM. The calendar keeps it here as it moves. With several
   * months it opens with this one first; after that a day given here that is not on show becomes the first month.
   */
  month?: string;
  /** Today, YYYY-MM-DD; the reader's own date if left out. */
  today?: string;
  /** Names of the months and days, and the first day of the week. */
  locale?: string;
  /** Called with YYYY-MM when the month on show changes: with several months, the first of them. */
  onMonthChange?: (month: string) => void;
  /** Something of the app's in the header, between the month's name and the two buttons: a switch of views, say. */
  headerExtra?: Child;
  /** A key under the grid, saying what each mark means, in these words; none without it. */
  legend?: CalendarLegend;
}

type Root = NurvusElement<HTMLDivElement, CalendarProps>;

/**
 * A month of days in the page, with a count under each day that has any. Same markup as the React Calendar. It keeps
 * the focused day in `month` and the chosen one in `value`: a move rebuilds it in place and the focus follows.
 */
export default function Calendar(props: CalendarProps = {}): Root {
  // view="auto": the view its width fits, measured once it is on the page (the month until then), and its watcher.
  let fits: 'month' | 'week' = 'month';
  let watch: ResizeObserver | null = null;
  // With several months: the first one on show, kept from one build to the next. It moves only when the day leaves
  // them, or the months are turned.
  let kept: Day | null = null;
  return updatable(({ value, onChange, marks = {}, view: asked = 'auto', months, month, today, locale, onMonthChange, headerExtra, legend, className, id, events, ...rest }: CalendarProps) => {
    const view = asked === 'auto' ? fits : asked;
    const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
    const now = parseDay(today) ?? todayOf();
    const chosen = parseDay(value);
    const focus = parseDay(month) ?? chosen ?? now;
    const rootId = fieldId(id as string | undefined, 'calendar');
    const titleId = `${rootId}-title`;
    const firstDay = weekStart(lang);
    const unit = view === 'week' ? 'week' : 'month';
    // Several months are the month view's: a week is one week whatever `months` says.
    const count = view === 'month' ? monthsOf(months) : 1;
    // The first month on show: the one kept, unless the focused day is not in them (the app gave another `month`).
    const first = kept && monthShown(kept, count, focus) ? kept : firstOf(focus);
    kept = first;
    const several = count > 1 ? monthsFrom(first, count) : null;

    // Moves the focused day (and chooses it), rebuilds, and puts the focus back where it was: on the day, or a button.
    // `turn`: the two buttons and Page Up and Down turn the months with the day; an arrow or a click moves them only
    // when the day leaves the months on show.
    const move = (root: Root, day: Day, how: { choose?: boolean; refocus: string; turn?: boolean }) => {
      const start = viewAfter(first, count, focus, day, !!how.turn);
      // The month on show: the first of several; with one month or a week, the focused day's.
      if (!sameMonth(several ? start : day, several ? first : focus)) onMonthChange?.(toYmd(several ? start : day).slice(0, 7));
      kept = start;
      const next = root.update(how.choose ? { month: toYmd(day), value: toYmd(day) } : { month: toYmd(day) });
      next.querySelector<HTMLElement>(how.refocus)?.focus();
      if (how.choose) onChange?.(toYmd(day));
    };
    const rootOf = (event: Event) => (event.currentTarget as HTMLElement).closest('.calendar') as Root;
    const cell = '[role="gridcell"][tabindex="0"]';

    const step = (n: -1 | 1) => Button({
      type: 'ghost',
      tone: 'muted',
      size: 'small',
      icon: n < 0 ? 'chevron-left' : 'chevron-right',
      'aria-label': `${n < 0 ? 'Previous' : 'Next'} ${unit}`,
      'data-step': String(n),
      onClick: (event: Event) => move(rootOf(event), stepFrom(focus, view, n), { refocus: `[data-step="${n}"]`, turn: view === 'month' }),
    });

    const rowsOf = (of: Day) => weeksOf(of, view, firstDay).map((week) => ({
      tag: 'tr',
      children: week.map((day) => {
        if (!day) return { tag: 'td' };
        const ymd = toYmd(day);
        const mark = marks[ymd];
        const shown = mark && mark.count > 0 ? mark : undefined;
        return {
          tag: 'td',
          role: 'gridcell',
          'data-day': ymd,
          'data-tone': shown?.tone === 'danger' ? 'danger' : undefined,
          tabindex: sameDay(day, focus) ? '0' : '-1',
          'aria-label': dayLabel(lang, day, shown ? (shown.label ?? String(shown.count)) : undefined),
          'aria-selected': sameDay(day, chosen) ? 'true' : undefined,
          'aria-current': sameDay(day, now) ? 'date' : undefined,
          children: {
            tag: 'span',
            className: 'calendar-cell',
            'aria-hidden': 'true',
            children: [
              { tag: 'span', className: 'calendar-day', children: formatDay(lang, { day: 'numeric' }, day) },
              shown ? Badge({ className: 'calendar-count', count: shown.count, tone: shown.tone === 'danger' ? 'danger' : 'neutral' }) : null,
            ],
          },
        };
      }),
    }));

    // One month's grid (or the one week's), named by the title with this id.
    const gridOf = (of: Day, labelledBy: string) => ({
      tag: 'table',
      className: 'calendar-grid',
      role: 'grid',
      'aria-labelledby': labelledBy,
      children: [
        { tag: 'thead', children: { tag: 'tr', children: weekdays(lang, firstDay).map((w) => ({ tag: 'th', scope: 'col', abbr: w.long, children: w.short })) } },
        { tag: 'tbody', children: rowsOf(of) },
      ],
    });

    const root = spawn<HTMLDivElement>({
      className: classNames(className, 'calendar', CONSTANT.CLASS_PREFIX),
      id: rootId,
      'data-view': view,
      // Several months are a group named by the months it shows; one month is named by its grid, as before.
      ...(several ? { 'data-months': String(count), role: 'group', 'aria-labelledby': titleId } : null),
      ...rest,
      events: {
        ...events,
        click: (event: PointerEvent, el: HTMLElement) => {
          const td = (event.target as HTMLElement).closest<HTMLElement>('td[data-day]');
          const day = td && el.contains(td) ? parseDay(td.dataset.day) : null;
          if (day) move(el as Root, day, { choose: true, refocus: cell });
          if (events && events.click) events.click(event, el);
        },
        keydown: (event: KeyboardEvent, el: HTMLElement) => {
          if ((event.target as HTMLElement).matches('[role="gridcell"]')) {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              move(el as Root, focus, { choose: true, refocus: cell });
            } else {
              const next = dayForKey(event.key, event.shiftKey, focus, firstDay);
              if (next) { event.preventDefault(); move(el as Root, next, { refocus: cell, turn: turnsMonths(event.key) }); }
            }
          }
          if (events && events.keydown) events.keydown(event, el);
        },
      },
      tag: 'div',
      children: [
        {
          className: 'calendar-head',
          children: [
            { tag: 'span', className: 'calendar-title', id: titleId, 'aria-live': 'polite', children: monthsLabel(lang, several ? first : focus, count) },
            headerExtra ?? null,
            step(-1),
            step(1),
          ],
        },
        // Several: each month under its own name, in equal columns that wrap (Calendar.scss).
        several ? {
          className: 'calendar-months',
          children: several.map((of, i) => ({
            className: 'calendar-month',
            'data-month': toYmd(of).slice(0, 7),
            children: [
              { className: 'calendar-month-title', id: `${titleId}-${i}`, children: formatDay(lang, { month: 'long', year: 'numeric' }, of) },
              gridOf(of, `${titleId}-${i}`),
            ],
          })),
        } : gridOf(focus, titleId),
        // The key: each mark as the grid draws it, then its word; hidden from a screen reader (each day says its marks).
        legend ? {
          className: 'calendar-legend',
          'aria-hidden': 'true',
          children: [
            { tag: 'span', className: 'calendar-key', children: [Badge({ count: 2, tone: 'neutral' }), legend.count] },
            legend.danger ? { tag: 'span', className: 'calendar-key', children: [Badge({ count: 2, tone: 'danger' }), legend.danger] } : null,
            { tag: 'span', className: 'calendar-key', children: [{ tag: 'span', className: 'calendar-key-today' }, legend.today ?? 'Today'] },
            { tag: 'span', className: 'calendar-key', children: [{ tag: 'span', className: 'calendar-key-selected' }, legend.selected ?? 'Selected'] },
          ],
        } : null,
      ],
    });

    // view="auto": once on the page, and whenever its width changes, draw the view that fits (the focus stays on its day).
    if (watch) { watch.disconnect(); watch = null; }
    if (asked === 'auto' && typeof ResizeObserver !== 'undefined') {
      watch = new ResizeObserver(() => {
        if (!root.isConnected) return;
        const next = viewFits(root.getBoundingClientRect().width);
        if (next === fits) return;
        fits = next;
        const held = root.contains(document.activeElement);
        const rebuilt = (root as Root).update({});
        if (held) rebuilt.querySelector<HTMLElement>(cell)?.focus();
      });
      watch.observe(root);
    }
    return root;
  }, props);
}
