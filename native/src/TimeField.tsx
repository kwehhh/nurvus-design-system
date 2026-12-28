import { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text as RNText, View, type GestureResponderEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import Sheet from './Sheet';
import type { TextFieldSize } from './TextField';
import { nearestTime, nowOf, parseTime, shownTime, timeLabel, timeSteps, toHm } from './shared/time';
import metrics from './shared/textFieldMetrics.json';
import { locale } from './locale';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export interface TimeFieldProps extends Omit<ViewProps, 'children' | 'style'> {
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
  /** The chosen time as HH:MM on a 24-hour clock ('09:00', '21:30'), or '' for none yet. A time of day, not a moment: no date, no time zone. */
  value?: string;
  /** Called with the new time (HH:MM), and the press that picked it. */
  onChange?: (value: string, event: GestureResponderEvent) => void;
  /** The earliest time it offers, HH:MM (a shop's opening, a visit's first slot). */
  min?: string;
  /** The latest time it offers, HH:MM. */
  max?: string;
  /** Minutes between the times it offers: 15 if you leave it out (9:00, 9:15, 9:30), as a calendar's time list. Minutes, not the `<input>`'s seconds. */
  step?: number;
  /** Shown but not usable: dimmed, and it doesn't open. */
  disabled?: boolean;
  /** React Native styles, on the wrapper (to size the field in a row: `{ flex: 1 }`). */
  style?: StyleProp<ViewStyle>;
}

// TextField's box (textFieldMetrics.json), as DateField draws it: the label 14/20 at 500; the box 4 under it at the
// size's height, a 1px edge in border-strong (accent while its list is open, with a second pixel inside), 8 corners,
// the page colour; the clock icon 16 muted, 8 before the time; the time in the size's type (16 to a finger), its
// figures all one width, the browser's --:-- muted while there is none. The box and its list write a time alike
// (time.ts timeLabel: "9:00 AM", no zero in front, so the box never says "09:00 AM" over the list's
// "9:00 AM"). Under it, 4 down: the hint 12/16 muted, or the error in danger with its icon. Disabled: half strength.
//
// Its list (for WordMe.sh's reminder): in a Sheet of actions named by the label, 12 inside, as wide as
// DateField's month grid (seven 44 squares, 36 off a touch screen); every `step` minutes from min to max (time.ts,
// NURVUS's, copied), each row as tall as a day, 8 corners, its time 14/20 with figures all one width in the phone's own
// clock (9:00 AM, or 9:00); the chosen one accent-fill with on-accent at 600. Seven rows show; it opens with the chosen
// time (or the one nearest now) in the middle. NURVUS's own list, not the system's wheel: no new package (DateField's
// rule), and the same on every phone.
const ROWS = 7;

/**
 * A time of day: TextField's box with the time in it, as the web's time field. A press opens NURVUS's list of times in a
 * Sheet, every `step` minutes from `min` to `max`, with the chosen time (or the one nearest now) in the middle. Picking
 * one sets it and closes the sheet. Screen readers hear the field's name and its time, and each row by its time.
 */
export default function TimeField({
  label,
  hideLabel = false,
  hint,
  error,
  size = 'medium',
  value,
  onChange,
  min,
  max,
  step = 15,
  disabled,
  style,
  ...restProps
}: TimeFieldProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const finger = touch();
  const m = metrics.sizes[size];
  const fontSize = finger ? metrics.touchFontSize : m.fontSize;
  const chosen = parseTime(value);
  const [open, setOpen] = useState(false);
  const list = useRef<ScrollView>(null);

  const edge = error ? colors.danger : open ? colors.accent : colors['border-strong'];
  const ring = error ? colors.danger : colors.accent;
  const note: TextStyle = typeStyle('hint', 0, fonts);
  const said = chosen !== null ? timeLabel(locale, chosen) : undefined;

  const cell = finger ? 44 : 36;
  const times = timeSteps({ step, min, max, value });
  const target = chosen ?? nearestTime(times, nowOf());
  // The chosen (or nearest) time in the middle of the seven rows that show.
  const middle = () => {
    const at = target === null ? 0 : times.indexOf(target);
    list.current?.scrollTo({ y: Math.max(0, (at - Math.floor(ROWS / 2)) * cell), animated: false });
  };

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
        onPress={ () => setOpen(true) }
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
              <Icon name="clock" size={ 16 } color={ colors['text-muted'] } />
              <RNText numberOfLines={ 1 } style={ [face('sans', '400', fonts), { flex: 1, fontSize, lineHeight: m.lineHeight, fontVariant: ['tabular-nums'], color: chosen !== null ? colors.text : colors['text-muted'] }] }>{ shownTime(locale, chosen) }</RNText>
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
          <ScrollView
            ref={ list }
            onContentSizeChange={ middle }
            style={ { width: cell * 7, height: Math.min(times.length, ROWS) * cell, flexGrow: 0 } }
          >
            { times.map((t) => {
              const isChosen = t === chosen;
              return (
                <Pressable
                  key={ t }
                  accessibilityRole="button"
                  accessibilityLabel={ timeLabel(locale, t) }
                  accessibilityState={ { selected: isChosen } }
                  // The web's aria-pressed (react-native-web passes it on); a phone says "selected".
                  { ...({ 'aria-pressed': isChosen } as object) }
                  onPress={ (event) => { setOpen(false); onChange?.(toHm(t), event); } }
                  style={ (state) => {
                    const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                    return [
                      { height: cell, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
                      isChosen ? { backgroundColor: colors['accent-fill'] } : hovered ? { backgroundColor: colors['surface-hover'] } : null,
                      byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle : null,
                    ] as StyleProp<ViewStyle>;
                  } }
                >
                  <RNText style={ [face('sans', isChosen ? '600' : '400', fonts), { fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'], color: isChosen ? colors['on-accent'] : colors.text }] }>
                    { timeLabel(locale, t) }
                  </RNText>
                </Pressable>
              );
            }) }
          </ScrollView>
        </View>
      </Sheet>
    </View>
  );
}
