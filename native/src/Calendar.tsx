import React from 'react';
import { Platform, Pressable, Text as RNText, View, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Badge from './Badge';
import Button from './Button';
import { locale as ownLocale } from './locale';
import {
  MONTH_MIN, MONTHS_GAP, dayForKey, dayLabel, firstOf, formatDay, monthShown, monthsFrom, monthsLabel, monthsOf, parseDay, sameDay, sameMonth, stepFrom, toYmd, todayOf,
  turnsMonths, viewAfter, viewFits, weekStart, weekdays, weeksOf,
  type CalendarMonths, type CalendarView, type Day,
} from './shared/month';
import { face, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type { CalendarMonths, CalendarView } from './shared/month';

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

export interface CalendarProps extends Omit<ViewProps, 'children' | 'style'> {
  /** The chosen day, YYYY-MM-DD. Leave it out to let the calendar keep its own. */
  value?: string | null;
  /** Called with the day someone chooses (a press; on the web a click, Enter or Space too), YYYY-MM-DD. */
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
  /** Names of the months and days, and the first day of the week. The phone's language if you leave it out. */
  locale?: string;
  /**
   * Called with YYYY-MM when the month on show changes (the buttons; on the web Page Up and Down, or an arrow across its edge).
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
  /** React Native styles for the calendar, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

/** A day's height: its number's 24 and its count's 18, 4 above and 2 between, 4 under (Calendar.scss: 3.25rem), and its hairline. */
const DAY = 52;

// Calendar.scss: the month's name 14/20 at 600 beside two small ghost buttons, 4 apart, 8 over the grid; the days of
// the week 12/16 at 500 muted, 28 tall; seven equal columns, a hairline round every day (blanks too), a day 52 tall:
// its number in a 24 circle (today's filled with accent-fill, on-accent at 600), 4 from the top, its count (a Badge) 2
// under it; the chosen day on accent-soft with its number at 600; surface-hover under the pointer; a keyboard's ring
// inside the day. The key: 12/20 muted, 8 under the grid, 16 between entries, 4 between a mark and its word.
/**
 * A month of days in the page, for seeing when things fall: a count under each day that has any (a Badge, red when
 * one is overdue), today filled, and a day to choose, after which the page shows what falls on it. It draws the month
 * wherever seven days of 44 fit, and the focused day's week where they do not. A screen reader hears each day by its
 * whole name with its marks ("Tuesday, December 8, 2026, 2 runs due"), today and the chosen day said too. On the web
 * (react-native-web) it is the date grid with one tab stop: the arrows by a day or a week, Page Up and Down by a
 * month, Enter or Space to choose. With `legend`, a key under the grid says what each mark means.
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
  style,
  onLayout,
  ...restProps
}: CalendarProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const lang = locale || ownLocale;
  const now = parseDay(today) ?? todayOf();
  const [own, setOwn] = React.useState<string | null>(null);
  const chosen = parseDay(value === undefined ? own : value);
  const [focus, setFocus] = React.useState<Day>(() => parseDay(month) ?? chosen ?? now);
  const firstDay = weekStart(lang);
  // view="auto": the month wherever seven days of 44 fit, measured once it is on the screen and whenever its width changes.
  const [fits, setFits] = React.useState<CalendarView>('month');
  const drawn: CalendarView = view === 'auto' ? fits : view;
  // With several months: the first one on show, and the calendar's width once it is laid out (their columns).
  const [start, setStart] = React.useState<Day>(() => firstOf(focus));
  const [width, setWidth] = React.useState(0);
  /** The first month on show as each key lands, as `on` is the day. */
  const from = React.useRef<Day | null>(null);
  const cells = React.useRef<Record<string, { focus?: () => void } | null>>({});
  const moved = React.useRef<string | null>(null);
  /** The focused day as each key lands: two keys can come before the days are drawn again. */
  const on = React.useRef<Day | null>(null);
  const web = Platform.OS === 'web';

  // After a key moved the focused day (the web), the focus follows it onto its cell.
  React.useEffect(() => {
    if (moved.current !== toYmd(focus)) return;
    moved.current = null;
    cells.current[toYmd(focus)]?.focus?.();
  });

  // Several months are the month view's: a week is one week whatever `months` says.
  const count = drawn === 'month' ? monthsOf(months) : 1;
  // The first month on show: the one kept, unless the focused day is not in them (`months` itself changed).
  const first = monthShown(start, count, focus) ? start : firstOf(focus);
  // `turn`: the two buttons and Page Up and Down turn the months with the day; an arrow or a press moves them only
  // when the day leaves the months on show.
  const go = (day: Day, follow: boolean, turn = false) => {
    const was = on.current ?? focus;
    const shown = from.current && monthShown(from.current, count, was) ? from.current : monthShown(first, count, was) ? first : firstOf(was);
    const next = viewAfter(shown, count, was, day, turn);
    // The month on show: the first of several; with one month or a week, the focused day's.
    if (!sameMonth(count > 1 ? next : day, count > 1 ? shown : was)) onMonthChange?.(toYmd(count > 1 ? next : day).slice(0, 7));
    moved.current = follow ? toYmd(day) : null;
    on.current = day;
    from.current = next;
    setFocus(day);
    setStart(next);
  };
  const choose = (day: Day) => {
    if (value === undefined) setOwn(toYmd(day));
    onChange?.(toYmd(day));
  };
  const several = count > 1 ? monthsFrom(first, count) : null;
  const title = monthsLabel(lang, several ? first : focus, count);
  // Several months in equal columns, 24 between: as many as fit at a month's least width (309), so they wrap onto the
  // next line where the next would not fit, and a month alone on its line is as wide as the others (whole px, so
  // three never pass the width). Until the width is known, a column.
  const columns = Math.max(1, Math.min(count, Math.floor((width + MONTHS_GAP) / (MONTH_MIN + MONTHS_GAP))));
  const column = width > 0 ? Math.floor((width - MONTHS_GAP * (columns - 1)) / columns) : undefined;
  const line = colors.border;
  const words = { fontSize: 14, lineHeight: 20, color: colors.text } as const;
  // The web's keys (react-native-web passes onKeyDown on): Enter and Space are the day's own press.
  const keys = web ? {
    onKeyDown: (e: { key: string; shiftKey: boolean; preventDefault: () => void }) => {
      const next = dayForKey(e.key, e.shiftKey, on.current ?? focus, firstDay);
      if (!next) return;
      e.preventDefault();
      go(next, true, turnsMonths(e.key));
    },
  } as object : null;
  const key = (mark: React.ReactNode, word: string) => (
    <View style={ { flexDirection: 'row', alignItems: 'center', gap: 4 } }>
      { mark }
      <RNText style={ [face('sans', '400', fonts), { fontSize: 12, lineHeight: 20, color: colors['text-muted'] }] }>{ word }</RNText>
    </View>
  );

  // One month's grid (or the one week's), named for a screen reader.
  const gridOf = (of: Day, named: string) => (
    <View role="grid" aria-label={ named } { ...keys }>
      <View role="row" style={ { flexDirection: 'row', height: 28 } }>
        { weekdays(lang, firstDay).map((w) => (
          <View key={ w.long } role="columnheader" aria-label={ w.long } style={ { flex: 1, alignItems: 'center', justifyContent: 'center' } }>
            <RNText style={ [face('sans', '500', fonts), { fontSize: 12, lineHeight: 16, color: colors['text-muted'] }] }>{ w.short }</RNText>
          </View>
        )) }
      </View>
      { /* A hairline round every day, blanks too: the grid draws its top and start, each day its end and foot, so no line is doubled. */ }
      <View style={ { borderTopWidth: 1, borderLeftWidth: 1, borderColor: line } }>
        { weeksOf(of, drawn, firstDay).map((week, i) => (
          <View key={ i } role="row" style={ { flexDirection: 'row' } }>
            { week.map((day, k) => {
              const edge: ViewStyle = { flex: 1, height: DAY + 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: line };
              if (!day) return <View key={ `blank-${k}` } style={ edge } />;
              const ymd = toYmd(day);
              const mark = marks[ymd];
              const shown = mark && mark.count > 0 ? mark : undefined;
              const isToday = sameDay(day, now);
              const isChosen = sameDay(day, chosen);
              // A phone's screen reader has no aria-current: today is said in the day's name.
              const said = [!web && isToday ? 'today' : null, shown ? (shown.label ?? String(shown.count)) : null].filter(Boolean).join(', ');
              return (
                <Pressable
                  key={ ymd }
                  ref={ (el) => { cells.current[ymd] = el as { focus?: () => void } | null; } }
                  testID={ `nurvus-calendar-day-${ymd}` }
                  role={ web ? 'gridcell' as never : 'button' }
                  aria-label={ dayLabel(lang, day, said || undefined) }
                  aria-selected={ isChosen ? true : undefined }
                  { ...(web && isToday ? { 'aria-current': 'date' } as object : null) }
                  tabIndex={ sameDay(day, focus) ? 0 : -1 }
                  onPress={ () => { go(day, true); choose(day); } }
                  style={ (state) => {
                    const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                    return [
                      edge,
                      { alignItems: 'center', paddingTop: 4, gap: 2, backgroundColor: isChosen ? colors['accent-soft'] : hovered ? colors['surface-hover'] : 'transparent' },
                      web ? { cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null,
                      // Inside the day, so the ring is not cut by its neighbours.
                      byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle : null,
                    ] as StyleProp<ViewStyle>;
                  } }
                >
                  <View style={ { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: isToday ? colors['accent-fill'] : 'transparent' } }>
                    <RNText style={ [face('sans', isToday || isChosen ? '600' : '400', fonts), words, { fontVariant: ['tabular-nums'] }, isToday ? { color: colors['on-accent'] } : null] }>{ formatDay(lang, { day: 'numeric' }, day) }</RNText>
                  </View>
                  { shown ? <Badge count={ shown.count } tone={ shown.tone === 'danger' ? 'danger' : 'neutral' } /> : null }
                </Pressable>
              );
            }) }
          </View>
        )) }
      </View>
    </View>
  );

  return (
    <View
      testID="nurvus-calendar"
      style={ [{ alignSelf: 'stretch' }, style] }
      onLayout={ (event: LayoutChangeEvent) => { if (view === 'auto') setFits(viewFits(event.nativeEvent.layout.width)); setWidth(event.nativeEvent.layout.width); onLayout?.(event); } }
      // Several months are a group named by the months it shows; one month is named by its grid, as before.
      { ...(several ? { role: 'group', 'aria-label': title } as object : null) }
      { ...restProps }
    >
      <View style={ { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 } }>
        <RNText accessibilityRole="header" aria-live="polite" numberOfLines={ 1 } style={ [face('sans', '600', fonts), words, { flex: 1, minWidth: 0 }] }>{ title }</RNText>
        { headerExtra }
        <Button type="ghost" tone="muted" size="small" icon="chevron-left" aria-label={ `Previous ${drawn}` } onPress={ () => go(stepFrom(focus, drawn, -1), false, drawn === 'month') } />
        <Button type="ghost" tone="muted" size="small" icon="chevron-right" aria-label={ `Next ${drawn}` } onPress={ () => go(stepFrom(focus, drawn, 1), false, drawn === 'month') } />
      </View>
      { several ? (
        // Each month under its own name: 14/20 at 600, 4 over the days of the week.
        <View testID="nurvus-calendar-months" style={ { flexDirection: 'row', flexWrap: 'wrap', gap: MONTHS_GAP } }>
          { several.map((of) => {
            const name = formatDay(lang, { month: 'long', year: 'numeric' }, of);
            return (
              <View key={ toYmd(of).slice(0, 7) } testID={ `nurvus-calendar-month-${toYmd(of).slice(0, 7)}` } style={ column === undefined ? { width: '100%' } : { width: column } }>
                <RNText accessibilityRole="header" numberOfLines={ 1 } style={ [face('sans', '600', fonts), words, { marginBottom: 4 }] }>{ name }</RNText>
                { gridOf(of, name) }
              </View>
            );
          }) }
        </View>
      ) : gridOf(focus, title) }
      { legend ? (
        // Each mark as the grid draws it, then its word. Hidden from a screen reader: each day already says its marks.
        <View testID="nurvus-calendar-legend" aria-hidden importantForAccessibility="no-hide-descendants" style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4, columnGap: 16, marginTop: 8 } }>
          { key(<Badge count={ 2 } tone="neutral" />, legend.count) }
          { legend.danger ? key(<Badge count={ 2 } tone="danger" />, legend.danger) : null }
          { key(<View style={ { width: 20, height: 20, borderRadius: 10, backgroundColor: colors['accent-fill'] } } />, legend.today ?? 'Today') }
          { key(<View style={ { width: 20, height: 20, borderWidth: 1, borderColor: line, backgroundColor: colors['accent-soft'] } } />, legend.selected ?? 'Selected') }
        </View>
      ) : null }
    </View>
  );
}
