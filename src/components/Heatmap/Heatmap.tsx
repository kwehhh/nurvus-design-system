import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { useFieldId } from '../../useFieldId';
import { weekStart } from '../Calendar/month';
import {
  HeatmapLegend, HeatmapMark, heatmapFocus, heatmapKey, heatmapModel, heatmapMonths, heatmapPointer, heatmapRange,
  heatmapStepShade, heatmapStepWords, heatmapSteps, heatmapWeekdays, parseDay, todayOf, toYmd,
} from '../../heatmap';
import '../Tooltip/Tooltip.scss';
import './Heatmap.scss';

export type { HeatmapMark, HeatmapLegend } from '../../heatmap';

export interface HeatmapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The first month on show, YYYY-MM (or a day in it, YYYY-MM-DD): today's month if you leave it out. */
  month?: string;
  /** How many months, side by side wherever they fit. */
  months?: number;
  /** What falls on each day, by YYYY-MM-DD: a count (its shade), a tone (danger: one is overdue, a red ring) and its words. */
  marks?: Record<string, HeatmapMark>;
  /**
   * How many a day needs for each shade, lowest first, up to four: [1, 2, 3, 5] is none, 1, 2, 3–4, 5 or more. With
   * fewer, the shades spread so the most is always the darkest (the brightest in a dark theme).
   */
  steps?: number[];
  /** Today, YYYY-MM-DD, ringed. The reader's own date if you leave it out (give one to fix it, as in a test). */
  today?: string;
  /** The chosen day, YYYY-MM-DD, dotted. Leave it out to let the heatmap keep its own. */
  value?: string | null;
  /** Called with the day someone chooses (a press, a click, Enter or Space), YYYY-MM-DD. */
  onChange?: (day: string) => void;
  /** A key under the months in the page's words: the shades, the red ring, today's ring (and the chosen day's dot); none without it. */
  legend?: HeatmapLegend;
  /** The words after each month's name, from its count (the marks in it added up): (n) => `${n} due`. None if you leave it out. */
  total?: (count: number, month: string) => string;
  /** What a day with nothing on it says after its date ("nothing due"); only the date if you leave it out. */
  emptyLabel?: string;
  /** Names of the months and days, and the first day of the week. The browser's language if you leave it out. */
  locale?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * Months of days as small squares, each shaded by how many things fall on it, so the busy weeks stand out at a
 * glance: GitHub's contribution graph, a month at a time (from FieldRun's "How busy the next three months are").
 * One hue, the accent: none, then four shades, each 3:1 against the page. A red ring on a day with something
 * overdue, a ring on today, a dot on the chosen day. Every day says its count in words too: its name for a screen
 * reader ("Wednesday, December 17, 2026: 3 runs due, 1 overdue") and a tooltip under the pointer. Each month is a
 * grid named by its month with one tab stop for them all: the arrows by a day or a week, Page Up and Down by a month,
 * Enter or Space (or a press) to choose. On a phone the months shrink side by side; a press picks the day under the
 * finger and a sideways slide moves along the days.
 */
export default function Heatmap({
  month,
  months: count = 3,
  marks = {},
  steps: given,
  today,
  value,
  onChange,
  legend,
  total,
  emptyLabel,
  locale,
  className,
  id,
  ...restProps
}: HeatmapProps) {
  const lang = locale || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  const now = parseDay(today) ?? todayOf();
  const firstDay = weekStart(lang);
  const steps = heatmapSteps(given);
  const months = heatmapMonths(month, count, now);
  const range = heatmapRange(months);
  const [own, setOwn] = React.useState<string | null>(null);
  const chosen = value === undefined ? own : value;
  const [moved, setMoved] = React.useState<string | null>(null);
  const focus = heatmapFocus(moved, chosen, now, range);
  const model = heatmapModel({ months, marks, steps, now, chosen: parseDay(chosen), focus, lang, firstDay, emptyLabel });
  const heads = heatmapWeekdays(lang, firstDay);
  const words = legend ? (legend.steps && legend.steps.length ? legend.steps : heatmapStepWords(steps)) : [];
  const rootId = useFieldId(id, 'heatmap');
  const root = React.useRef<HTMLDivElement>(null);
  const follow = React.useRef(false);

  const choose = (day: string) => {
    setMoved(day);
    if (value === undefined) setOwn(day);
    onChange?.(day);
  };
  // The pointer and the tooltip (shared with Respawn), on the element once it is on the page; `choose` is read fresh.
  const chooseRef = React.useRef(choose);
  chooseRef.current = choose;
  React.useEffect(() => {
    if (!root.current) return undefined;
    const pointer = heatmapPointer(root.current, (day) => chooseRef.current(day));
    return () => pointer.detach();
  }, []);

  // After a key moved the focused day, the focus follows it onto its square.
  React.useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    root.current?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus();
  });

  // From the day that has the focus (a screen reader or a script can put it on any day, not only the tab stop).
  const onKey = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches('[role="gridcell"]')) return;
    const from = parseDay(target.dataset.day) ?? focus;
    const next = heatmapKey(e.key, e.shiftKey, from, firstDay, range);
    if (!next) return;
    e.preventDefault();
    if (next === 'choose') choose(toYmd(from));
    else if (next !== 'stay') { follow.current = true; setMoved(toYmd(next)); }
  };

  return (
    <div ref={ root } className={ classNames(className, 'heatmap', CONSTANT.CLASS_PREFIX) } id={ rootId } { ...restProps }>
      <div className="heatmap-months">
        { model.map((m, i) => (
          <div className="heatmap-month" key={ m.ymd } data-month={ m.ymd }>
            <div className="heatmap-head" aria-hidden="true">
              <span className="heatmap-title"><span className="heatmap-long">{ m.long }</span><span className="heatmap-short">{ m.short }</span></span>
              { total ? <span className="heatmap-total" id={ `${rootId}-total-${i}` }>{ total(m.count, m.ymd) }</span> : null }
            </div>
            <table className="heatmap-grid" role="grid" aria-label={ m.name } aria-describedby={ total ? `${rootId}-total-${i}` : undefined } onKeyDown={ onKey }>
              <thead>
                <tr>
                  { heads.map((w) => <th key={ w.long } scope="col" abbr={ w.long }><span className="heatmap-weekday">{ w.narrow }</span></th>) }
                </tr>
              </thead>
              <tbody>
                { m.weeks.map((week, k) => (
                  <tr key={ k }>
                    { week.map((cell, j) => (cell ? (
                      <td
                        key={ cell.ymd }
                        role="gridcell"
                        data-day={ cell.ymd }
                        data-step={ cell.shade }
                        data-tone={ cell.danger ? 'danger' : undefined }
                        data-tip={ cell.tip }
                        tabIndex={ cell.focus ? 0 : -1 }
                        aria-label={ cell.label }
                        aria-selected={ cell.selected ? true : undefined }
                        aria-current={ cell.today ? 'date' : undefined }
                      >
                        <span className="heatmap-fill" aria-hidden="true" />
                      </td>
                    ) : <td key={ `blank-${j}` } />)) }
                  </tr>
                )) }
              </tbody>
            </table>
          </div>
        )) }
      </div>
      { legend ? (
        // The key: each mark as the months draw it, then its word. Hidden from a screen reader: each day says its own.
        <div className="heatmap-legend" aria-hidden="true">
          { words.slice(0, steps.length + 1).map((word, i) => (
            <span className="heatmap-key" key={ `${i}-${word}` }><span className="heatmap-swatch" data-step={ heatmapStepShade(i, steps.length) } />{ word }</span>
          )) }
          { legend.danger ? <span className="heatmap-key"><span className="heatmap-swatch" data-ring="danger" />{ legend.danger }</span> : null }
          <span className="heatmap-key"><span className="heatmap-swatch" data-ring="today" />{ legend.today ?? 'Today' }</span>
          { legend.selected ? <span className="heatmap-key"><span className="heatmap-swatch" data-dot="true" />{ legend.selected }</span> : null }
        </div>
      ) : null }
      <span className="heatmap-tip tooltip nurvus" data-open="false" data-placement="top" data-align="start" aria-hidden="true">
        <span className="tooltip-bubble" />
      </span>
    </div>
  );
}
