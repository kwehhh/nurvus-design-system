import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import Badge from '../Badge/Badge';
import Button from '../Button/Button';
import {
  CalendarMonths, CalendarView, Day, dayForKey, dayLabel, firstOf, formatDay, monthShown, monthsFrom, monthsLabel, monthsOf, parseDay, sameDay, sameMonth, stepFrom, toYmd, todayOf,
  turnsMonths, viewAfter, viewFits, weekStart, weekdays, weeksOf,
} from './month';
import './Calendar.scss';

export type { CalendarMonths, CalendarView } from './month';

// Measured before the browser shows it (and not on a server, where React warns of it).
const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export interface CalendarMark {
  /** How many things fall on the day: shown in a Badge under its number. */
  count: number;
  /**
   * neutral: a quiet count. danger: one of them is overdue, its day passed with nothing done on it yet (the count in
   * Badge's red). Not for every day that has passed: something done and waiting on someone is not overdue.
   */
  tone?: 'neutral' | 'danger';
  /** What the count means, read after the day's name ("2 runs due", "2 runs due, 1 overdue"). Without it the bare number is read. */
  label?: string;
}

/**
 * The words of the key under the grid: what a quiet count counts and what a red one means, in the page's words; today
 * and the chosen day have the calendar's own unless you give them.
 */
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

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The chosen day, YYYY-MM-DD. Leave it out to let the calendar keep its own. */
  value?: string | null;
  /** Called with the day someone chooses (a click, Enter or Space), YYYY-MM-DD. */
  onChange?: (day: string) => void;
  /** What falls on each day, by YYYY-MM-DD: a count and its tone. */
  marks?: Record<string, CalendarMark>;
  /**
   * auto: the month wherever seven days of a finger's 44 fit (the calendar at least 309 wide, as it is measured), else
   * the week: a 393 phone has the month, a 360 one the week. month: the weeks the month touches (four to six), at any
   * width. week: the one week that holds the focused day.
   */
  view?: CalendarView | 'auto';
  /**
   * How many months are drawn side by side: 1 (the default), 2 or 3, the month it opens on first, then the next one or
   * two. Each has its name over its own grid; one name for them all ("January – March 2027") and the one pair of
   * buttons sit over them, and turn them a month at a time. They share the width in equal columns and wrap onto the
   * next line where a month would be under seven days of 44 (309), so a phone has them in a column. The week view
   * draws its one week whatever this is.
   */
  months?: CalendarMonths;
  /** Where it opens, YYYY-MM or YYYY-MM-DD: the chosen day's month, or today's, if you leave it out. With several months, the first of them. */
  month?: string;
  /** Today, YYYY-MM-DD, ringed. The reader's own date if you leave it out (give one to fix it, as in a test). */
  today?: string;
  /** Names of the months and days, and the first day of the week. The browser's language if you leave it out. */
  locale?: string;
  /**
   * Called with YYYY-MM when the month on show changes (the buttons, Page Up and Down, or an arrow across its edge).
   * With several months, the first of them, when it changes: not when the day moves between months on show.
   */
  onMonthChange?: (month: string) => void;
  /**
   * Something of the app's in the header, between the month's name and the two buttons: a switch of views (Week, Month)
   * belongs beside the buttons that step it. The name keeps the room that is left, on one line.
   */
  headerExtra?: React.ReactNode;
  /** A key under the grid, saying what each mark means, in these words; none without it. */
  legend?: CalendarLegend;
  /** Custom class name. */
  className?: string;
}

/**
 * A month of days in the page, for seeing when things fall: a count under each
 * day that has any (a Badge, red when one is overdue), today filled, and a day to
 * choose, after which the page shows what falls on it. It is DateField's
 * calendar laid out in a page (the WAI-ARIA date grid): a grid named by its
 * month, one tab stop, the arrows by a day or a week, Page Up and Down by a
 * month, Enter or Space to choose. It draws the month wherever seven days of
 * 44 fit, a phone's too, and the focused day's week where they do not. With
 * `legend`, a key under the grid says what each mark means.
 */
export default function Calendar({
  value,
  onChange,
  marks = {},
  view = 'auto',
  months = 1,
  month,
  today,
  locale,
  onMonthChange,
  headerExtra,
  legend,
  className,
  id,
  ...restProps
}: CalendarProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const now = parseDay(today) ?? todayOf();
  const [own, setOwn] = React.useState<string | null>(null);
  const chosen = parseDay(value === undefined ? own : value);
  const [focus, setFocus] = React.useState<Day>(() => parseDay(month) ?? chosen ?? now);
  // With several months: the first one on show. It moves only when the day leaves them, or the months are turned.
  const [start, setStart] = React.useState<Day>(() => firstOf(focus));
  const moved = React.useRef(false);
  const rootId = useFieldId(id, 'calendar');
  const titleId = `${rootId}-title`;
  const firstDay = weekStart(lang);
  // view="auto": the month wherever seven days of 44 fit, measured once it is on the page and whenever its width changes.
  const box = React.useRef<HTMLDivElement>(null);
  const [fits, setFits] = React.useState<CalendarView>('month');
  const drawn: CalendarView = view === 'auto' ? fits : view;

  useLayout(() => {
    const el = box.current;
    if (view !== 'auto' || !el) return undefined;
    const measure = () => setFits(viewFits(el.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [view]);

  // After a key or a click moved the focused day, the focus follows it onto its cell.
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    box.current?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus();
  });

  // Several months are the month view's: a week is one week whatever `months` says.
  const count = drawn === 'month' ? monthsOf(months) : 1;
  // The first month on show: the one kept, unless the focused day is not in them (`months` itself changed).
  const first = monthShown(start, count, focus) ? start : firstOf(focus);
  // `turn`: the two buttons and Page Up and Down turn the months with the day; an arrow or a click moves them only
  // when the day leaves the months on show.
  const go = (day: Day, follow: boolean, turn = false) => {
    const next = viewAfter(first, count, focus, day, turn);
    // The month on show: the first of several; with one month or a week, the focused day's.
    if (!sameMonth(count > 1 ? next : day, count > 1 ? first : focus)) onMonthChange?.(toYmd(count > 1 ? next : day).slice(0, 7));
    moved.current = follow;
    setFocus(day);
    setStart(next);
  };
  const choose = (day: Day) => {
    if (value === undefined) setOwn(toYmd(day));
    onChange?.(toYmd(day));
  };
  const unit = drawn;

  const several = count > 1 ? monthsFrom(first, count) : null;
  const label = monthsLabel(lang, several ? first : focus, count);
  // One month's grid (or the one week's), named by the title with this id.
  const gridOf = (of: Day, labelledBy: string) => (
    <table
      className="calendar-grid"
      role="grid"
      aria-labelledby={ labelledBy }
      onKeyDown={ (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(focus); return; }
        const next = dayForKey(e.key, e.shiftKey, focus, firstDay);
        if (!next) return;
        e.preventDefault();
        go(next, true, turnsMonths(e.key));
      } }
    >
      <thead>
        <tr>
          { weekdays(lang, firstDay).map((w) => <th key={ w.long } scope="col" abbr={ w.long }>{ w.short }</th>) }
        </tr>
      </thead>
      <tbody>
        { weeksOf(of, drawn, firstDay).map((week, i) => (
          <tr key={ i }>
            { week.map((day, k) => {
              if (!day) return <td key={ `blank-${k}` } />;
              const ymd = toYmd(day);
              const mark = marks[ymd];
              const shown = mark && mark.count > 0 ? mark : undefined;
              return (
                <td
                  key={ ymd }
                  role="gridcell"
                  data-day={ ymd }
                  data-tone={ shown?.tone === 'danger' ? 'danger' : undefined }
                  tabIndex={ sameDay(day, focus) ? 0 : -1 }
                  aria-label={ dayLabel(lang, day, shown ? (shown.label ?? String(shown.count)) : undefined) }
                  aria-selected={ sameDay(day, chosen) ? true : undefined }
                  aria-current={ sameDay(day, now) ? 'date' : undefined }
                  onClick={ () => { go(day, true); choose(day); } }
                >
                  <span className="calendar-cell" aria-hidden="true">
                    <span className="calendar-day">{ formatDay(lang, { day: 'numeric' }, day) }</span>
                    { shown ? <Badge className="calendar-count" count={ shown.count } tone={ shown.tone === 'danger' ? 'danger' : 'neutral' } /> : null }
                  </span>
                </td>
              );
            }) }
          </tr>
        )) }
      </tbody>
    </table>
  );

  return (
    <div
      ref={ box }
      className={ classNames(className, 'calendar', CONSTANT.CLASS_PREFIX) }
      id={ rootId }
      data-view={ drawn }
      // Several months are a group named by the months it shows; one month is named by its grid, as before.
      { ...(several ? { 'data-months': count, role: 'group', 'aria-labelledby': titleId } : null) }
      { ...restProps }
    >
      <div className="calendar-head">
        <span className="calendar-title" id={ titleId } aria-live="polite">{ label }</span>
        { headerExtra }
        <Button type="ghost" tone="muted" size="small" icon="chevron-left" aria-label={ `Previous ${unit}` } data-step="-1" onClick={ () => go(stepFrom(focus, drawn, -1), false, drawn === 'month') } />
        <Button type="ghost" tone="muted" size="small" icon="chevron-right" aria-label={ `Next ${unit}` } data-step="1" onClick={ () => go(stepFrom(focus, drawn, 1), false, drawn === 'month') } />
      </div>
      { several ? (
        // Each month under its own name, in equal columns that wrap (Calendar.scss).
        <div className="calendar-months">
          { several.map((of, i) => (
            <div className="calendar-month" key={ toYmd(of).slice(0, 7) } data-month={ toYmd(of).slice(0, 7) }>
              <div className="calendar-month-title" id={ `${titleId}-${i}` }>{ formatDay(lang, { month: 'long', year: 'numeric' }, of) }</div>
              { gridOf(of, `${titleId}-${i}`) }
            </div>
          )) }
        </div>
      ) : gridOf(focus, titleId) }
      { legend ? (
        // The key: each mark as the grid draws it, then its word. Hidden from a screen reader:
        // each day already says its marks ("today", "2 runs due, 1 overdue", selected).
        <div className="calendar-legend" aria-hidden="true">
          <span className="calendar-key"><Badge count={ 2 } tone="neutral" />{ legend.count }</span>
          { legend.danger ? <span className="calendar-key"><Badge count={ 2 } tone="danger" />{ legend.danger }</span> : null }
          <span className="calendar-key"><span className="calendar-key-today" />{ legend.today ?? 'Today' }</span>
          <span className="calendar-key"><span className="calendar-key-selected" />{ legend.selected ?? 'Selected' }</span>
        </div>
      ) : null }
    </div>
  );
}
