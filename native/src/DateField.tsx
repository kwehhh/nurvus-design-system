import { useState } from 'react';
import { Platform, Text as RNText, View, type GestureResponderEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Icon from './Icon';
import Sheet from './Sheet';
import type { TextFieldSize } from './TextField';
import { dayLabel, formatDay, parseDay, plusDays, plusMonths, sameDay, todayOf, toYmd, weekdays, weeksOf, weekStart, type Day } from './shared/month';
import metrics from './shared/textFieldMetrics.json';
import { locale } from './locale';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export interface DateFieldProps extends Omit<ViewProps, 'children' | 'style'> {
  /** The field's name, shown above it and tied to it. */
  label: string;
  /** Keep the label for screen readers only. */
  hideLabel?: boolean;
  /** One line of help under the field. Hidden while an error shows. */
  hint?: string;
  /** What is wrong, under the field in the danger color with an icon. */
  error?: string;
  /** Height: 32, 40 or 48, as TextField. */
  size?: TextFieldSize;
  /** The chosen day as YYYY-MM-DD, or '' for none yet. A day, not a moment: no time, no time zone. */
  value?: string;
  /** Called with the new day (YYYY-MM-DD), and the press that picked it. */
  onChange?: (value: string, event: GestureResponderEvent) => void;
  /** The earliest day it takes, YYYY-MM-DD. For a deadline, today: a picker that offers a day in the past is a picker that lies. */
  min?: string;
  /** The latest day it takes, YYYY-MM-DD. */
  max?: string;
  /**
   * On the web, NURVUS's own month grid (the default) or, with `false`, the browser's calendar. A phone has no browser
   * calendar: it always opens NURVUS's month grid, in a Sheet, whatever this says. Kept so the same code draws on both.
   */
  calendar?: boolean;
  /** Shown but not usable: dimmed, and it doesn't open. */
  disabled?: boolean;
  /** React Native styles, on the wrapper (to size the field in a row: `{ flex: 1 }`). */
  style?: StyleProp<ViewStyle>;
}

// TextField's box (textFieldMetrics.json, as DateField.scss draws it): the label 14/20 at 500; the box 4 under it at the
// size's height, a 1px edge in border-strong (accent while its calendar is open, with a second pixel inside), 8 corners,
// the page colour; the calendar icon 16 muted, 8 before the day; the day in the size's type (16 to a finger), its
// figures all one width, the browser's mm/dd/yyyy muted while there is none. Under it, 4 down: the hint 12/16 muted, or
// the error in danger with its icon. Disabled: half strength.
//
// Its calendar (DateField.scss's .date-calendar, calendar.ts's month): in a Sheet on a phone (no system picker without
// another package), 12 inside; the month's name 14/20 at 600 between two 32 buttons with a turned corner, 8 above the
// grid; the days of the week 12/16 at 500 muted, 28 tall; six weeks of days 36 square (44 to a finger), 8 corners,
// their figures all one width: today in the accent at 600, the chosen day accent-fill with on-accent at 600, a day
// before min or after max text-subtle. The date math is NURVUS's (Calendar's month.ts, copied).
const FIRST_DAY = weekStart(locale);

/** A day as the browser's date field writes it here (12/24/2026), or its pattern while there is none (mm/dd/yyyy). */
function shown(day: Day | null): string {
  const sample = day ?? { y: 2006, m: 11, d: 22 };
  try {
    const parts = new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(sample.y, sample.m - 1, sample.d)));
    if (day) return parts.map((p) => p.value).join('');
    const empty: Record<string, string> = { year: 'yyyy', month: 'mm', day: 'dd' };
    return parts.map((p) => empty[p.type] ?? p.value).join('');
  } catch {
    return day ? toYmd(day) : 'yyyy-mm-dd';
  }
}

/** Dropdown's turned corner, pointing back (-1) or on (1). */
function Corner({ step, color }: { step: -1 | 1; color: string }) {
  return <View style={ { width: 6, height: 6, borderLeftWidth: 1.5, borderBottomWidth: 1.5, borderColor: color, transform: step < 0 ? [{ translateX: 1 }, { rotate: '45deg' }] : [{ translateX: -1 }, { rotate: '225deg' }] } } />;
}

/**
 * A day: TextField's box with the day in it, as the web's date field. A press opens NURVUS's month grid in a Sheet,
 * on the chosen day or today; days before `min` or after `max` can't be taken. Picking a day sets it and closes the
 * sheet. Screen readers hear the field's name and its day, and each day of the grid by its whole name.
 */
export default function DateField({
  label,
  hideLabel = false,
  hint,
  error,
  size = 'medium',
  value,
  onChange,
  min,
  max,
  calendar = true,
  disabled,
  style,
  ...restProps
}: DateFieldProps) {
  void calendar; // A phone always opens NURVUS's month grid.
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const finger = touch();
  const m = metrics.sizes[size];
  const fontSize = finger ? metrics.touchFontSize : m.fontSize;
  const chosen = parseDay(value);
  const low = parseDay(min);
  const high = parseDay(max);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<Day>(() => todayOf());
  const today = todayOf();
  const outside = (d: Day) => (!!low && toYmd(d) < toYmd(low)) || (!!high && toYmd(d) > toYmd(high));
  const clamp = (d: Day) => (low && toYmd(d) < toYmd(low) ? low : high && toYmd(d) > toYmd(high) ? high : d);

  const edge = error ? colors.danger : open ? colors.accent : colors['border-strong'];
  const ring = error ? colors.danger : colors.accent;
  const note: TextStyle = typeStyle('hint', 0, fonts);
  const said = chosen ? formatDay(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, chosen) : undefined;

  const first: Day = { y: focus.y, m: focus.m, d: 1 };
  const weeks = weeksOf(focus, 'month', FIRST_DAY);
  // Always six weeks, as the web's calendar: it keeps its height from month to month.
  while (weeks.length < 6) weeks.push(Array.from({ length: 7 }, () => null));
  const cell = finger ? 44 : 36;
  const canBack = !(low && toYmd(plusDays(first, -1)) < toYmd(low));
  const canOn = !(high && toYmd(plusMonths(first, 1)) > toYmd(high));
  const step = (n: -1 | 1, can: boolean, name: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ name }
      accessibilityState={ { disabled: !can } }
      disabled={ !can }
      hitSlop={ finger ? 6 : undefined }
      onPress={ () => setFocus((f) => clamp(plusMonths(f, n))) }
      style={ (state) => {
        const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [
          { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8, opacity: can ? 1 : 0.5 },
          hovered && can ? { backgroundColor: colors['surface-hover'] } : null,
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
        ] as StyleProp<ViewStyle>;
      } }
    >
      { (state) => {
        const { hovered } = state as typeof state & { hovered?: boolean };
        return <Corner step={ n } color={ hovered && can ? colors.text : colors['text-muted'] } />;
      } }
    </Pressable>
  );

  return (
    <View style={ [{ flexDirection: 'column', gap: 4, minWidth: 0, alignSelf: 'stretch' }, style] } { ...restProps }>
      { hideLabel ? null : (
        <RNText importantForAccessibility="no" accessibilityElementsHidden style={ [face('sans', '500', fonts), { fontSize: 14, lineHeight: 20, color: colors.text }] }>{ label }</RNText>
      ) }
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ label }
        accessibilityValue={ said ? { text: said } : undefined }
        { ...(error || hint ? { accessibilityHint: error ?? hint } : null) }
        aria-invalid={ error ? true : undefined }
        accessibilityState={ { disabled: !!disabled, expanded: open } }
        // The web's name for the same state (react-native-web writes aria-* only): open or shut, to a browser's screen reader.
        aria-expanded={ open }
        disabled={ disabled }
        onPress={ () => { setFocus(clamp(chosen ?? today)); setOpen(true); } }
        style={ (state) => {
          const { focused } = state as typeof state & { focused?: boolean };
          return [
            { flexDirection: 'row', alignItems: 'center', gap: 8, height: m.height, paddingHorizontal: m.paddingX, borderWidth: 1, borderColor: byKeys(focused) && !error ? colors.accent : edge, borderRadius: m.radius, backgroundColor: colors.bg, opacity: disabled ? 0.5 : 1 },
            Platform.OS === 'web' ? { cursor: disabled ? 'not-allowed' : 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null,
          ] as StyleProp<ViewStyle>;
        } }
      >
        { (state) => {
          const { focused } = state as typeof state & { focused?: boolean };
          return (
            <>
              { open || byKeys(focused) ? <View style={ { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 1, borderColor: ring, borderRadius: Math.max(0, m.radius - 1) } } /> : null }
              <Icon name="calendar" size={ 16 } color={ colors['text-muted'] } />
              <RNText numberOfLines={ 1 } style={ [face('sans', '400', fonts), { flex: 1, fontSize, lineHeight: m.lineHeight, fontVariant: ['tabular-nums'], color: chosen ? colors.text : colors['text-muted'] }] }>{ shown(chosen) }</RNText>
            </>
          );
        } }
      </Pressable>
      { error ? (
        <View style={ { flexDirection: 'row', alignItems: 'flex-start', gap: 4 } }>
          <View style={ { height: note.lineHeight, justifyContent: 'center' } }><Icon name="alert-circle" size={ 16 } color={ colors.danger } /></View>
          <RNText style={ [note, { color: colors.danger, flexShrink: 1 }] }>{ error }</RNText>
        </View>
      ) : hint ? (
        <RNText style={ [note, { color: colors['text-muted'] }] }>{ hint }</RNText>
      ) : null }
      <Sheet visible={ open } onClose={ () => setOpen(false) } variant="action" label={ label }>
        <View style={ { alignSelf: 'center', padding: 12 } }>
          <View style={ { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 } }>
            { step(-1, canBack, 'Previous month') }
            <RNText accessibilityRole="header" accessibilityLiveRegion="polite" style={ [face('sans', '600', fonts), { fontSize: 14, lineHeight: 20, color: colors.text }] }>{ formatDay(locale, { month: 'long', year: 'numeric' }, first) }</RNText>
            { step(1, canOn, 'Next month') }
          </View>
          <View role="grid" aria-label={ formatDay(locale, { month: 'long', year: 'numeric' }, first) }>
            <View style={ { flexDirection: 'row' } }>
              { weekdays(locale, FIRST_DAY).map((w) => (
                <View key={ w.long } style={ { width: cell, height: 28, alignItems: 'center', justifyContent: 'center' } } accessibilityLabel={ w.long }>
                  <RNText style={ [face('sans', '500', fonts), { fontSize: 12, lineHeight: 16, color: colors['text-muted'] }] }>{ w.short }</RNText>
                </View>
              )) }
            </View>
            { weeks.map((week, w) => (
              <View key={ w } style={ { flexDirection: 'row' } }>
                { week.map((day, i) => {
                  if (!day) return <View key={ i } style={ { width: cell, height: cell } } />;
                  const isChosen = sameDay(day, chosen);
                  const isToday = sameDay(day, today);
                  const off = outside(day);
                  return (
                    <Pressable
                      key={ i }
                      accessibilityRole="button"
                      accessibilityLabel={ dayLabel(locale, day, isToday ? 'today' : undefined) }
                      accessibilityState={ { selected: isChosen, disabled: off } }
                      // The web's aria-pressed (react-native-web passes it on); a phone says "selected".
                      { ...({ 'aria-pressed': isChosen } as object) }
                      disabled={ off }
                      onPress={ (event) => { setOpen(false); onChange?.(toYmd(day), event); } }
                      style={ (state) => {
                        const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                        return [
                          { width: cell, height: cell, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
                          isChosen && !off ? { backgroundColor: colors['accent-fill'] } : hovered && !off ? { backgroundColor: colors['surface-hover'] } : null,
                          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 1 } as ViewStyle : null,
                        ] as StyleProp<ViewStyle>;
                      } }
                    >
                      <RNText
                        style={ [
                          face('sans', isChosen || isToday ? '600' : '400', fonts),
                          { fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'], color: off ? colors['text-subtle'] : isChosen ? colors['on-accent'] : isToday ? colors.accent : colors.text },
                          off ? face('sans', '400', fonts) : null,
                        ] }
                      >
                        { formatDay(locale, { day: 'numeric' }, day) }
                      </RNText>
                    </Pressable>
                  );
                }) }
              </View>
            )) }
          </View>
        </View>
      </Sheet>
    </View>
  );
}
