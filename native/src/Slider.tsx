import { useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  Text as RNText,
  View,
  useWindowDimensions,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { Reach } from './Reach';
import { mix, seeThrough } from './color';
import metrics from './shared/sliderMetrics.json';
import {
  SLIDER_MARKED_LABEL, SLIDER_PAGE, sliderAtPlace, sliderMarks, sliderPlace, sliderRange, sliderStep, sliderText, sliderValue, sliderValueText, type SliderMark,
} from './shared/slider';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';

export type SliderSize = 'small' | 'medium';
export type SliderLabelPlacement = 'above' | 'beside';
export type { SliderMark };
/** What moved it: a drag, a screen reader's swipe (VoiceOver, TalkBack), or a key (the web, through react-native-web). */
export type SliderChangeEvent = GestureResponderEvent | AccessibilityActionEvent | NativeSyntheticEvent<{ key: string }>;

export interface SliderProps extends Omit<ViewProps, 'children' | 'style'> {
  /** What it sets ("Divider", "Volume"): shown above it, and its name for screen readers. */
  label: string;
  /** Keep the label for screen readers only: where the words around it already say what it sets. */
  hideLabel?: boolean;
  /** The value, when you hold it (pair with onChange). Leave it out to let the slider keep its own, from `defaultValue`. */
  value?: number;
  /** The first value when the slider keeps its own. `min` (with steps, the first of them) if you leave it out. */
  defaultValue?: number;
  /** The lowest value, at the start of the track. */
  min?: number;
  /** The highest value, at the end of the track. */
  max?: number;
  /** How far one step moves it: a screen reader's swipe, a key, and where a drag snaps to. Page Up and Page Down move ten steps, Home and End to the ends. */
  step?: number;
  /**
   * The values it can take, when they are not evenly apart ([0, 4, 8, 12, 16, 24, 32, 48, 64]): they sit evenly along
   * the track, a swipe or a key moves to the next, Page Up and Page Down ten along (or to the end), and a drag stops only
   * on them. A value between them is taken to the nearest. With it, min, max and step are not used.
   */
  steps?: number[];
  /** Called with the new value as it moves (every step of a drag, every swipe or key), and the event. */
  onChange?: (value: number, event: SliderChangeEvent) => void;
  /** Where the label sits: above the track (the default), or beside it, on one line with the track and the value, for a toolbar with no height to spare. */
  labelPlacement?: SliderLabelPlacement;
  /** Shows the value at the right, above the track (beside it, after the track). */
  showValue?: boolean;
  /** The value in words ("50%", "1.5×"): shown with showValue, and what screen readers say for it. The number itself if you leave it out. */
  format?: (value: number) => string;
  /**
   * Words under the track, at values: true puts one at every value it can take (each of `steps`, or each step from min
   * to max: for a short range); or a list of `{ value, label }`, the label the number itself if you leave it out.
   */
  marks?: boolean | SliderMark[];
  /**
   * One value marked in the accent, its words bold under the track: the default, or what it is today, to come back to.
   * Screen readers hear its name after it when the slider is on it ("16 px, the default").
   */
  marked?: number;
  /** What the marked value is, said after it when the slider is on it: "the default" if you leave it out ("today", "now"). */
  markedLabel?: string;
  /** Can't be moved now: drawn at half strength, and skipped by the keyboard and screen readers' actions. */
  disabled?: boolean;
  /** The row the thumb moves along: small (32 tall, the default) or medium (40), a Button's of the same size, so it lines up with the controls beside it. */
  size?: SliderSize;
  /** React Native styles for the whole, after NURVUS's (to size it in a row: `{ flex: 1 }`). */
  style?: StyleProp<ViewStyle>;
}

// Slider.scss, from sliderMetrics.json (Slider's metrics.json, copied): the label (caption, 500) and the value (caption,
// muted, tabular figures) on one line, 8 apart; then the row the thumb moves along, 32 or 40 tall (a Button's), its
// track 4 or 6 (a Progress bar's) inset half a thumb at each end, round, border-strong with a tenth of the text in it;
// the fill and the 16 or 20 thumb in accent-fill. Held: a 4 halo of the accent at 24%. On keyboard focus the thumb has
// the 2px accent ring every control has. Marks: 12 on a 16 line under the row, muted, the marked one in the accent at
// 600; the whole slider is that much taller, and nothing after it is covered. Disabled: the row and the value at half.
const FULL = 9999;

/**
 * One value from a range, by dragging a thumb along a track: a divider across two pictures, an amount to fade. A
 * press anywhere on the row puts the thumb there, and a drag moves it, stopping on its steps. Screen readers hear an
 * adjustable named by its label, with its value in words; a swipe up or down moves it a step (VoiceOver, TalkBack). On
 * the web (react-native-web) Tab reaches it, and ← → ↑ ↓ move a step, Page Up and Page Down ten, Home and End to the
 * ends, as the web's own Slider. With `steps` it takes only those values, evenly along the track; `marks` write values
 * under the track, and `marked` picks one out in the accent.
 */
export default function Slider({
  label,
  hideLabel = false,
  labelPlacement = 'above',
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  steps,
  onChange,
  showValue = false,
  format,
  marks = false,
  marked,
  markedLabel = SLIDER_MARKED_LABEL,
  disabled,
  size = 'small',
  style,
  ...restProps
}: SliderProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width: windowWidth } = useWindowDimensions();
  const range = sliderRange({ min, max, step, steps });
  const [own, setOwn] = useState(() => sliderValue(defaultValue ?? range.min, range));
  const current = sliderValue(value === undefined ? own : value, range);
  const at = sliderPlace(current, range);
  const s = metrics.sizes[size] ?? metrics.sizes.small;
  const drawn = sliderMarks(marks, range, marked);
  const [rowWidth, setRowWidth] = useState(0);
  const [held, setHeld] = useState(false);
  const [ring, setRing] = useState(false);
  const caption = typeStyle('caption', windowWidth, fonts);
  const beside = labelPlacement === 'beside';

  // The newest of everything a drag needs: the responder is made once, and reads them here.
  const latest = useRef({ current, range, rowWidth, disabled, thumb: s.thumb, set: (_next: number, _event: SliderChangeEvent) => {} });
  latest.current = {
    current,
    range,
    rowWidth,
    disabled,
    thumb: s.thumb,
    set: (next: number, event: SliderChangeEvent) => {
      if (next === current) return;
      if (value === undefined) setOwn(next);
      onChange?.(next, event);
    },
  };
  // Where a press or a drag is along the row: the thumb's middle stops from half a thumb in at each end, as on the web.
  const toValue = (x: number) => {
    const { range: r, rowWidth: w, thumb } = latest.current;
    return sliderAtPlace(w > thumb ? (x - thumb / 2) / (w - thumb) : 0, r);
  };
  const grantX = useRef(0);
  const responder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !latest.current.disabled,
    onMoveShouldSetPanResponder: () => !latest.current.disabled,
    // A drag that has started stays the slider's (a list around it doesn't take it over).
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (event) => {
      grantX.current = event.nativeEvent.locationX;
      setHeld(true);
      setRing(false);
      latest.current.set(toValue(grantX.current), event);
    },
    onPanResponderMove: (event, gesture) => latest.current.set(toValue(grantX.current + gesture.dx), event),
    onPanResponderRelease: () => setHeld(false),
    onPanResponderTerminate: () => setHeld(false),
  })).current;

  const said = sliderValueText(current, format, marked, markedLabel);
  const onAction = (event: AccessibilityActionEvent) => {
    if (disabled) return;
    const by = event.nativeEvent.actionName === 'increment' ? 1 : event.nativeEvent.actionName === 'decrement' ? -1 : 0;
    if (by) latest.current.set(sliderStep(current, by, range), event);
  };
  // The web (react-native-web): the keys of the web's Slider. A phone has none: a screen reader's swipe moves it.
  const keys: Record<string, (v: number) => number> = {
    ArrowRight: (v) => sliderStep(v, 1, range),
    ArrowUp: (v) => sliderStep(v, 1, range),
    ArrowLeft: (v) => sliderStep(v, -1, range),
    ArrowDown: (v) => sliderStep(v, -1, range),
    PageUp: (v) => sliderStep(v, SLIDER_PAGE, range),
    PageDown: (v) => sliderStep(v, -SLIDER_PAGE, range),
    Home: () => range.min,
    End: () => range.max,
  };
  const web = Platform.OS === 'web' ? {
    onKeyDown: (event: NativeSyntheticEvent<{ key: string }> & { key?: string; preventDefault?: () => void }) => {
      const move = keys[event.key ?? event.nativeEvent.key];
      if (!move || disabled) return;
      event.preventDefault?.();
      latest.current.set(move(current), event);
    },
    // The ring for the keyboard only (the web's :focus-visible), not for a press.
    onFocus: (event: NativeSyntheticEvent<unknown>) => {
      const el = (event.nativeEvent as { target?: { matches?: (q: string) => boolean } } | undefined)?.target;
      let keyboard = true;
      try { keyboard = el?.matches ? el.matches(':focus-visible') : true; } catch { keyboard = true; }
      setRing(keyboard);
    },
    onBlur: () => setRing(false),
  } : {};

  const text = sliderText(current, format);
  const words: TextStyle = { ...caption, fontVariant: ['tabular-nums'] };
  const labelEl = hideLabel ? null : (
    <RNText numberOfLines={ beside ? 1 : undefined } style={ [caption, face('sans', '500', fonts), { color: colors.text }] }>{ label }</RNText>
  );
  const valueEl = showValue ? (
    <RNText numberOfLines={ 1 } style={ [words, { color: colors['text-muted'], marginLeft: beside ? 0 : 'auto', opacity: disabled ? 0.5 : 1 }] }>{ text }</RNText>
  ) : null;
  const halo = metrics.halo;
  const markWords: TextStyle = { fontSize: metrics.markFontSize, lineHeight: metrics.markLineHeight, fontVariant: ['tabular-nums'] };
  const extra = touch() ? Math.max(0, (metrics.fingerTarget - s.height) / 2) : 0;

  const control = (
    <View
      { ...responder.panHandlers }
      // Its width: where a press or a drag is along it, and where the marks go.
      onLayout={ (e: LayoutChangeEvent) => setRowWidth(e.nativeEvent.layout.width) }
      hitSlop={ extra ? { top: extra, bottom: extra } : undefined }
      style={ [{ height: s.height, position: 'relative', opacity: disabled ? 0.5 : 1 }, beside ? { flex: 1, minWidth: 64 } : null] }
    >
      { /* Its reach on the web, where hitSlop does nothing (Reach.tsx). */ }
      <Reach slop={ extra ? { top: extra, bottom: extra } : undefined } />
      { /* The track, inset half a thumb at each end; its fill up to the thumb's middle. */ }
      <View style={ { pointerEvents: 'none', position: 'absolute', top: (s.height - s.track) / 2, left: s.thumb / 2, right: s.thumb / 2, height: s.track, borderRadius: FULL, overflow: 'hidden', backgroundColor: mix(colors['border-strong'], colors.text, 0.9) } }>
        <View style={ { position: 'absolute', top: 0, bottom: 0, left: 0, width: `${at * 100}%`, backgroundColor: colors['accent-fill'] } } />
      </View>
      { held && !disabled ? (
        <View style={ { pointerEvents: 'none', position: 'absolute', top: (s.height - s.thumb) / 2 - halo, left: `${at * 100}%`, marginLeft: -s.thumb * at - halo, width: s.thumb + halo * 2, height: s.thumb + halo * 2, borderRadius: FULL, backgroundColor: seeThrough(colors.accent, 0.24) } } />
      ) : null }
      <View
        style={ [
          { pointerEvents: 'none', position: 'absolute', top: (s.height - s.thumb) / 2, left: `${at * 100}%`, marginLeft: -s.thumb * at, width: s.thumb, height: s.thumb, borderRadius: FULL, backgroundColor: colors['accent-fill'] },
          ring ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
        ] }
      />
      { drawn.length ? (
        // Under the row: each mark centred under where the thumb's middle stops for it; at an end, inside the slider's
        // width (centred when it fits in a thumb's width). Measured once laid out.
        <View style={ { pointerEvents: 'none', position: 'absolute', top: s.height, left: 0, right: 0, height: metrics.markLineHeight } }>
          { drawn.map((m) => {
            const c = s.thumb / 2 + (rowWidth - s.thumb) * m.at;
            const half = Math.max(0, Math.min(c, rowWidth - c));
            const box: ViewStyle = m.edge === 'start' ? { left: 0, minWidth: s.thumb }
              : m.edge === 'end' ? { right: 0, minWidth: s.thumb }
                : { left: c - half, width: half * 2 };
            if (!m.edge && !rowWidth) return null;
            return (
              <View key={ `${m.value}-${m.label}` } style={ [{ position: 'absolute', top: 0, alignItems: 'center' }, box] }>
                <RNText numberOfLines={ 1 } style={ [markWords, face('sans', m.marked ? '600' : '400', fonts), { color: m.marked ? colors.accent : colors['text-muted'] }] }>{ m.label }</RNText>
              </View>
            );
          }) }
        </View>
      ) : null }
    </View>
  );

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={ label }
      accessibilityState={ { disabled: !!disabled } }
      // The web's name for the same state (react-native-web writes aria-* only).
      aria-disabled={ disabled ? true : undefined }
      accessibilityActions={ disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }] }
      onAccessibilityAction={ onAction }
      aria-valuemin={ range.min }
      aria-valuemax={ range.max }
      aria-valuenow={ current }
      aria-valuetext={ said }
      focusable={ !disabled }
      { ...web }
      // A block on the web (a div): the whole width of what holds it.
      style={ [
        { alignSelf: 'stretch', minWidth: 0 },
        beside ? { flexDirection: 'row', alignItems: 'center', gap: 8 } : null,
        drawn.length ? { paddingBottom: metrics.markLineHeight } : null,
        style,
      ] }
      { ...restProps }
    >
      { beside ? (
        <>
          { labelEl }
          { control }
          { valueEl }
        </>
      ) : (
        <>
          { labelEl || valueEl ? (
            <View style={ { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 } }>
              { labelEl }
              { valueEl }
            </View>
          ) : null }
          { control }
        </>
      ) }
    </View>
  );
}
