import React from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, Text as RNText, View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { mix, seeThrough } from './color';
import { locale as ownLocale } from './locale';
import {
  heatmapFocus, heatmapKey, heatmapModel, heatmapMonths, heatmapRange, heatmapStepShade, heatmapStepWords, heatmapSteps, heatmapWeekdays,
  parseDay, todayOf, toYmd, type HeatmapCell, type HeatmapLegend, type HeatmapMark,
} from './shared/heatmapModel';
import motion from './shared/motion.json';
import { weekStart } from './shared/month';
import { FLOATS, FLOAT_PADDING, floatShift, floatKeep } from './shared/floatFit';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import TooltipBubble from './TooltipBubble';

export type { HeatmapLegend, HeatmapMark } from './shared/heatmapModel';

export interface HeatmapProps extends Omit<ViewProps, 'children' | 'style' | 'id'> {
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
  /** Names of the months and days, and the first day of the week. The phone's language if you leave it out. */
  locale?: string;
  /** React Native styles for the heatmap, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

const { show: SHOW } = motion.tooltip;
/** CSS's "ease", the curve motion.json names for a tooltip. */
const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);
/** A month's name and total: one 20 line, 4 over its days (Heatmap.scss). */
const HEAD = 24;
/** The days of the week: a 16 line in a row of 20, once a month is 168 wide (a day 24). */
const WEEKDAYS = 20;

// Heatmap.scss, with the same numbers. The months side by side, 16 apart, each an equal share of the room from 88 to
// 210 wide (days of about 11 to 28, 2 between them), wrapping where they would be narrower. A month's name at 600 and
// its total, muted, 14/20, 4 over its days; the short name ("Dec") until the month is 144 wide. A day's box is its
// whole seventh of the row, its square 1 inside it, so a press anywhere in a month lands on a day. A square's corners
// 2 (4 once the month is 168 wide, where the days of the week show over their columns, 12/16 at 500, muted). The
// shades: one hue, the accent: none is the text at 8%, then the accent at 70% and 90%, then the accent toward the
// text colour (20%, 50%). Today a 2 ring in the text colour, 1 off the shade; a day with something overdue the same
// in the danger colour. The chosen day a dot of 40% in its middle (the page's colour on a shade, the text's on none).
// Under a pointer a hairline round the square; a keyboard's focus the accent ring round the day's box. The key:
// 12/20 muted, 8 under the months, 16 between entries, 4 between a 12 mark and its word. The tooltip: NURVUS's
// Tooltip bubble, 8 over the day, centred on it, kept 8 inside the screen and between the heatmap's own sides.
/**
 * Months of days as small squares, each shaded by how many things fall on it, so the busy weeks stand out at a
 * glance. One hue, the accent: none, then four shades. A red ring on a day with something overdue, a ring on today, a
 * dot on the chosen day. Every day says its count in words too: its name for a screen reader ("Wednesday, December
 * 17, 2026: 3 runs due, 1 overdue") and a tooltip over it: under a pointer or a keyboard's focus on the web, and
 * over the day a finger pressed on a phone. A press chooses the day. On the web each month is a grid named by its
 * month with one tab stop for them all: the arrows by a day or a week, Page Up and Down by a month, Enter or Space
 * to choose. On a narrow screen the months shrink side by side.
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
  style,
  onLayout,
  ...restProps
}: HeatmapProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const screen = useWindowDimensions();
  const web = Platform.OS === 'web';
  const lang = locale || ownLocale;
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
  const keyWords = legend ? (legend.steps && legend.steps.length ? legend.steps : heatmapStepWords(steps)) : [];

  // Where each month is, as it is laid out: its width says which name it shows, whether the days of the week show,
  // and where a day's tooltip goes.
  const [boxes, setBoxes] = React.useState<Record<string, { x: number; y: number; width: number }>>({});
  const [frame, setFrame] = React.useState<{ x: number; width: number; height: number }>({ x: 0, width: 0, height: 0 });
  const root = React.useRef<View>(null);
  const cells = React.useRef<Record<string, { focus?: () => void } | null>>({});
  const follow = React.useRef<string | null>(null);
  /** The day that has the focus, whatever put it there. */
  const on = React.useRef<string | null>(null);

  // The tooltip's day: the last one a pointer came onto, a finger pressed or a keyboard's focus reached. A pointer
  // leaving it gives it back to the day a keyboard is on, if one is; a finger lifting leaves it over the day it chose.
  // Esc puts it away.
  const [tipDay, setTipDay] = React.useState<string | null>(null);
  const [keyed, setKeyed] = React.useState<string | null>(null);
  const [bubble, setBubble] = React.useState<{ width: number; height: number } | null>(null);
  const shown = React.useRef(new Animated.Value(0)).current;
  const open = !!tipDay;
  React.useEffect(() => {
    if (open) root.current?.measureInWindow((x, _y, width) => setFrame((was) => (was.x === x && was.width === width ? was : { ...was, x, width })));
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (on) Animated.timing(shown, { toValue: open ? 1 : 0, duration: reduce ? 0 : SHOW.ms, easing: EASE, useNativeDriver: !web }).start();
    });
    return () => { on = false; };
  }, [open, shown, web, screen.width]);
  React.useEffect(() => {
    const page = (globalThis as { document?: { addEventListener: (type: string, heard: (event: { key: string }) => void) => void; removeEventListener: (type: string, heard: (event: { key: string }) => void) => void } }).document;
    if (!open || !web || !page) return undefined;
    const esc = (event: { key: string }) => { if (event.key === 'Escape') setTipDay(null); };
    page.addEventListener('keydown', esc);
    return () => page.removeEventListener('keydown', esc);
  }, [open, web]);

  // After a key moved the focused day (the web), the focus follows it onto its square.
  React.useEffect(() => {
    // Only once the months are drawn with that day as the focused one: a second key can land before they are.
    if (follow.current !== toYmd(focus)) return;
    follow.current = null;
    cells.current[toYmd(focus)]?.focus?.();
  });

  const choose = (day: string) => {
    setMoved(day);
    if (value === undefined) setOwn(day);
    onChange?.(day);
  };
  // The web's keys (react-native-web passes onKeyDown on), from the day that has the focus. Enter and Space are the day's own press.
  const keys = web ? {
    onKeyDown: (e: { key: string; shiftKey: boolean; preventDefault: () => void }) => {
      // From the day that has the focus, kept as each key lands: two keys can come before the months are drawn again.
      const next = heatmapKey(e.key, e.shiftKey, parseDay(on.current) ?? focus, firstDay, range);
      if (!next || next === 'choose') return;
      e.preventDefault();
      if (next !== 'stay') { on.current = toYmd(next); follow.current = on.current; setMoved(on.current); }
    },
  } as object : null;

  const shade = (step: number): string => (
    step <= 0 ? seeThrough(colors.text, 0.08)
      : step === 1 ? seeThrough(colors.accent, 0.7)
        : step === 2 ? seeThrough(colors.accent, 0.9)
          : step === 3 ? mix(colors.accent, colors.text, 0.8)
            : mix(colors.accent, colors.text, 0.5)
  );
  const small: TextStyle = { ...face('sans', '400', fonts), fontSize: 14, lineHeight: 20, color: colors.text };

  /** A day's square: its shade; a ring 1 off it for today or something overdue; a dot in its middle when it is the chosen day. */
  const square = (cell: HeatmapCell, radius: number, hovered: boolean) => {
    const ring = cell.danger ? colors.danger : cell.today ? colors.text : null;
    const dot = cell.selected ? <View style={ { width: '40%', minWidth: 3, height: '40%', minHeight: 3, borderRadius: 999, backgroundColor: cell.shade === 0 ? colors.text : colors.bg } } /> : null;
    const hair = hovered ? { boxShadow: `0 0 0 1px ${colors['text-muted']}` } as ViewStyle : null;
    if (!ring) return <View style={ [{ width: '100%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius, backgroundColor: shade(cell.shade) }, hair] }>{ dot }</View>;
    return (
      <View style={ [{ width: '100%', aspectRatio: 1, padding: 1, borderWidth: 2, borderColor: ring, borderRadius: radius }, hair] }>
        <View style={ { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: Math.max(0, radius - 3), backgroundColor: shade(cell.shade) } }>{ dot }</View>
      </View>
    );
  };

  // The tooltip's place: over its day, centred on it, then kept 8 inside the screen. Counted from the months as they
  // are laid out: a day is a seventh of its month wide and as tall, under the month's name (and the days of the week).
  let tip: { text: string; left: number; bottom: number } | null = null;
  if (tipDay) {
    model.forEach((m) => m.weeks.forEach((week, k) => week.forEach((cell, j) => {
      const box = boxes[m.ymd];
      if (!cell || cell.ymd !== tipDay || !box) return;
      const day = box.width / 7;
      const top = box.y + HEAD + (box.width >= 168 ? WEEKDAYS : 0) + k * day;
      const centre = frame.x + box.x + (j + 0.5) * day;
      const width = bubble?.width ?? 0;
      // Kept 8 inside the screen, then between the heatmap's own sides: what holds it may cut what passes them.
      const inScreen = centre - width / 2 + floatShift(centre - width / 2, width, screen.width);
      tip = { text: cell.tip || cell.label, left: frame.width ? floatKeep(inScreen, width, frame.x, frame.x + frame.width) : inScreen, bottom: frame.height - top + FLOATS.tooltip.gap };
    })));
  }
  const tipAt = tip as { text: string; left: number; bottom: number } | null;

  const mark = (node: React.ReactNode, word: string, key: string) => (
    <View key={ key } style={ { flexDirection: 'row', alignItems: 'center', gap: 4 } }>
      { node }
      <RNText style={ [face('sans', '400', fonts), { fontSize: 12, lineHeight: 20, color: colors['text-muted'] }] }>{ word }</RNText>
    </View>
  );
  const swatch: ViewStyle = { width: 12, height: 12, borderRadius: corner(2, look) };

  return (
    <View
      ref={ root }
      testID="nurvus-heatmap"
      style={ [{ alignSelf: 'stretch' }, style] }
      onLayout={ (event: LayoutChangeEvent) => { const { height } = event.nativeEvent.layout; setFrame((was) => (was.height === height ? was : { ...was, height })); onLayout?.(event); } }
      { ...restProps }
    >
      <View style={ { flexDirection: 'row', flexWrap: 'wrap', gap: 16 } }>
        { model.map((m) => {
          const width = boxes[m.ymd]?.width ?? 0;
          const wide = width >= 168;
          const radius = corner(wide ? 4 : 2, look);
          const sum = total ? total(m.count, m.ymd) : null;
          return (
            <View
              key={ m.ymd }
              testID={ `nurvus-heatmap-month-${m.ymd}` }
              onLayout={ (event: LayoutChangeEvent) => {
                const { x, y, width: w } = event.nativeEvent.layout;
                setBoxes((was) => (was[m.ymd] && was[m.ymd].x === x && was[m.ymd].y === y && was[m.ymd].width === w ? was : { ...was, [m.ymd]: { x, y, width: w } }));
              } }
              style={ { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 88, maxWidth: 210 } }
            >
              <View aria-hidden importantForAccessibility="no-hide-descendants" style={ { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, height: 20, marginBottom: 4 } }>
                <RNText numberOfLines={ 1 } style={ [small, face('sans', '600', fonts)] }>{ width >= 144 ? m.long : m.short }</RNText>
                { sum ? <RNText numberOfLines={ 1 } style={ [small, { color: colors['text-muted'] }] }>{ sum }</RNText> : null }
              </View>
              <View role="grid" aria-label={ sum ? `${m.name}, ${sum}` : m.name } { ...keys }>
                { /* The days of the week: named to a screen reader always, shown once a day is 24 or more. */ }
                {
                  <View role="row" style={ { flexDirection: 'row', height: wide ? WEEKDAYS : 0 } }>
                    { heads.map((w) => (
                      <View key={ w.long } role="columnheader" aria-label={ w.long } style={ { flex: 1, alignItems: 'center', justifyContent: 'center' } }>
                        { wide ? <RNText style={ [face('sans', '500', fonts), { fontSize: 12, lineHeight: 16, color: colors['text-muted'] }] }>{ w.narrow }</RNText> : null }
                      </View>
                    )) }
                  </View>
                }
                { m.weeks.map((week, k) => (
                  <View key={ k } role="row" style={ { flexDirection: 'row' } }>
                    { week.map((cell, j) => (cell ? (
                      <Pressable
                        key={ cell.ymd }
                        ref={ (el) => { cells.current[cell.ymd] = el as { focus?: () => void } | null; } }
                        testID={ `nurvus-heatmap-day-${cell.ymd}` }
                        role={ web ? 'gridcell' as never : 'button' }
                        aria-label={ !web && cell.today ? `${cell.label}, today` : cell.label }
                        aria-selected={ cell.selected ? true : undefined }
                        { ...(web && cell.today ? { 'aria-current': 'date' } as object : null) }
                        tabIndex={ cell.focus ? 0 : -1 }
                        onPress={ () => { setTipDay(cell.ymd); choose(cell.ymd); } }
                        onHoverIn={ () => setTipDay(cell.ymd) }
                        onHoverOut={ () => setTipDay((was) => (was === cell.ymd ? keyed : was)) }
                        onFocus={ (event) => {
                          on.current = cell.ymd;
                          let byKeys = true;
                          try { byKeys = (event.target as unknown as { matches?: (selector: string) => boolean }).matches?.(':focus-visible') ?? true; } catch { byKeys = true; }
                          if (byKeys && web) { setKeyed(cell.ymd); setTipDay(cell.ymd); }
                        } }
                        onBlur={ () => { setKeyed((was) => (was === cell.ymd ? null : was)); setTipDay((was) => (was === cell.ymd ? null : was)); } }
                        style={ (state) => [
                          { flex: 1, padding: 1 },
                          web ? { cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null,
                          (state as typeof state & { focused?: boolean }).focused ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
                        ] as StyleProp<ViewStyle> }
                      >
                        { (state) => square(cell, radius, !!(state as typeof state & { hovered?: boolean }).hovered) }
                      </Pressable>
                    ) : <View key={ `blank-${j}` } style={ { flex: 1, padding: 1 } } />)) }
                  </View>
                )) }
              </View>
            </View>
          );
        }) }
      </View>
      { legend ? (
        // The key: each mark as the months draw it, then its word. Hidden from a screen reader: each day says its own.
        <View testID="nurvus-heatmap-legend" aria-hidden importantForAccessibility="no-hide-descendants" style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4, columnGap: 16, marginTop: 8 } }>
          { keyWords.slice(0, steps.length + 1).map((word, i) => mark(<View style={ [swatch, { backgroundColor: shade(heatmapStepShade(i, steps.length)) }] } />, word, `${i}-${word}`)) }
          { legend.danger ? mark(<View style={ [swatch, { borderWidth: 2, borderColor: colors.danger }] } />, legend.danger, 'danger') : null }
          { mark(<View style={ [swatch, { borderWidth: 2, borderColor: colors.text }] } />, legend.today ?? 'Today', 'today') }
          { legend.selected ? mark(<View style={ [swatch, { alignItems: 'center', justifyContent: 'center', backgroundColor: shade(0) }] }><View style={ { width: '40%', minWidth: 3, height: '40%', minHeight: 3, borderRadius: 999, backgroundColor: colors.text } } /></View>, legend.selected, 'selected') : null }
        </View>
      ) : null }
      { tipAt ? (
        // A rail as wide as the screen, so the bubble is as wide as its words and its place is counted from the
        // screen's own edge. Nothing in it takes a press: the days under it stay the pointer's.
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={ { position: 'absolute', left: -frame.x, width: screen.width, bottom: tipAt.bottom, flexDirection: 'row', zIndex: 1100, pointerEvents: 'none' } }>
          <Animated.View
            onLayout={ (event: LayoutChangeEvent) => { const { width, height } = event.nativeEvent.layout; setBubble((was) => (was && was.width === width && was.height === height ? was : { width, height })); } }
            style={ { marginLeft: tipAt.left, maxWidth: screen.width - FLOAT_PADDING * 2, opacity: bubble ? shown : 0, transform: [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [SHOW.from.translatePx, 0] }) }] } }
          >
            <TooltipBubble testID="nurvus-heatmap-tip">{ tipAt.text }</TooltipBubble>
          </Animated.View>
        </View>
      ) : null }
    </View>
  );
}
