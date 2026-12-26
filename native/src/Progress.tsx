import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text as RNText, View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Icon from './Icon';
import { iconBesideWords } from './shared/iconSize';
import motion from './shared/motion.json';
import { PROGRESS_STATUS, clampPercent, progressPercentText, progressStatusWord, progressValueText, type ProgressStatus } from './shared/progress';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type ProgressSize = 'small' | 'medium' | 'large';
export type ProgressFill = 'solid' | 'gradient';
export type { ProgressStatus };

export interface ProgressProps extends Omit<ViewProps, 'children'> {
  /** How far along, 0 to 100. */
  percent?: number;
  /** Bar height. */
  size?: ProgressSize;
  /** The bar color: active (accent), success, warning or critical (danger). With a label or showValue, a status also shows as an icon and a word. */
  status?: ProgressStatus;
  /** The bar in one colour (solid) or in two, fading along it (gradient: the theme's progress-from to progress-to, and the value in the accent). Active bars only: a status keeps its one colour. */
  fill?: ProgressFill;
  /** Picks this bar out from the others (the top one of a list): its own two colours (progress-highlight-from to -to) and the value in the warning colour. Active bars only. */
  highlight?: boolean;
  /** The bar starts at 0 and slides to its value the first time it is on screen, once, in 1.1s; then it glides as usual. Screen readers hear the real value from the start; with less motion asked for, it is simply at its value. */
  slideIn?: boolean;
  /** What is in progress ("Uploading"): shown above the bar, and its name for screen readers. */
  label?: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Shows the percent (and the status, as an icon and a word) at the right, above the bar. */
  showValue?: boolean;
  /** What screen readers say for the value, instead of "40%" (e.g. "3 of 8 files"). */
  valueText?: string;
  /**
   * The percent written your way, beside the bar and for screen readers: (n) => `${n} percent`. "40%" if you leave it
   * out (and `locale`).
   */
  format?: (percent: number) => string;
  /**
   * The language the percent is written in, its own way: 'tr' writes "%40", 'fr' "40 %", 'ja' "40%". "40%" if you leave
   * it out (and `format`), whatever the phone's language.
   */
  locale?: string;
  /**
   * The status's word in the app's language, beside its icon and heard after the value ('Tamamlandı'). Done, Needs
   * attention or Failed (by `status`) if you leave it out. An active bar has none.
   */
  statusLabel?: string;
  /** React Native styles for the whole, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Progress.scss: the track 4, 6 or 8 tall with 12 corners, the surface colour with a hairline edge inside it (so an
// empty track shows on any background), the bar over it; above, the label (caption, 500) and the value (caption,
// muted, or the status colour; all of it tabular figures), 8 apart and centred, 4 above the track. The bar's width glides
// to each new share over 0.3s on the web's curve (0.2, 0.8, 0.2, 1); with less motion asked for, it steps. The motion
// is shared/motion.json's (progress), copied from NURVUS by native/build.mjs, the numbers the web's CSS is built from.
const HEIGHT: Record<ProgressSize, number> = { small: 4, medium: 6, large: 8 };
const RADIUS = 12;
const { glide: GLIDE_DATA, slideIn: SLIDE_DATA } = motion.progress;
const curve = ([a, b, c, d]: number[]) => Easing.bezier(a, b, c, d);
const GLIDE = { duration: GLIDE_DATA.ms, easing: curve(GLIDE_DATA.easing) };
// slideIn (20 Dec 2026, johnyagiz.dev's skill bars): from 0 to the value in 1.1s on (0.22, 1, 0.36, 1), the first time
// the bar is on screen. React Native has no IntersectionObserver: the bar measures where it is in the window as it is
// laid out, then every 250ms until it is in: 18% of it in the window, not counting the window's lowest 8% (the web's
// rootMargin), as motion.json's inView.
const SLIDE = { duration: SLIDE_DATA.ms, easing: curve(SLIDE_DATA.easing) };
const LOOK_EVERY_MS = 250;

/** Whether a bar `top` from the window's top and `height` tall is on screen in a window `windowHeight` tall (motion.json's inView). */
function inView(top: number, height: number, windowHeight: number): boolean {
  const { share, bottomMargin } = SLIDE_DATA.inView;
  if (!(height > 0) || !(windowHeight > 0)) return false;
  const seen = Math.min(top + height, windowHeight * (1 - bottomMargin)) - Math.max(top, 0);
  return seen / height >= share;
}

/**
 * A progress bar: how far along something is. Screen readers hear it as a
 * progress bar with its label and value ("Uploading, progress bar, 40%").
 * Its status is never color alone: with a label or showValue it shows as an
 * icon and a word too, and screen readers hear the word.
 */
export default function Progress({
  percent = 0,
  size = 'medium',
  status = 'active',
  fill = 'solid',
  highlight = false,
  slideIn = false,
  label,
  hideLabel = false,
  showValue = false,
  valueText,
  format,
  locale,
  statusLabel,
  style,
  onLayout,
  ...restProps
}: ProgressProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width, height: windowHeight } = useWindowDimensions();
  const value = clampPercent(percent);
  const meaning = PROGRESS_STATUS[status] || PROGRESS_STATUS.active;
  const head = (label && !hideLabel) || showValue;
  const caption = typeStyle('caption', width, fonts);
  const solid = status === 'success' ? colors.success : status === 'warning' ? colors.warning : status === 'critical' ? colors.danger : colors['accent-fill'];
  // Two colours, or the highlighted bar's two (Progress.scss, 20 Dec 2026): an active bar only, its status colour
  // otherwise. The value beside it takes the accent at 600, or the warning colour on the highlighted one (chart colours
  // are never words). No glow.
  const fade = status !== 'active' ? null
    : highlight ? [colors['progress-highlight-from'], colors['progress-highlight-to']]
      : fill === 'gradient' ? [colors['progress-from'], colors['progress-to']] : null;
  const valueColor = status !== 'active' ? solid : !fade ? colors['text-muted'] : highlight ? colors.warning : colors.accent;
  const valueFace = fade ? face('sans', '600', fonts) : null;
  const fadeId = `nv-progress-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  // The bar glides to each new share (Progress.scss); Reduce Motion: it steps (the web's transition: none). With
  // slideIn it waits at 0 until it is on screen, slides in once, then glides; only for a bar that has it as it mounts:
  // turned off while it waits, the bar glides to its value. Screen readers hear the value throughout.
  const shown = useRef(new Animated.Value(slideIn ? 0 : value)).current;
  const [still, setStill] = useState(false);
  const [waiting, setWaiting] = useState(slideIn);
  const slideNext = useRef(slideIn);
  const box = useRef<View>(null);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setStill(on); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (!slideIn) setWaiting(false);
  }, [slideIn]);
  const look = useCallback(() => {
    const el = box.current;
    if (!el) return;
    el.measureInWindow((x, y, w, h) => { if (inView(y, h, windowHeight)) setWaiting(false); });
  }, [windowHeight]);
  useEffect(() => {
    // Reduce Motion: the plain width below, nothing to wait for.
    if (!waiting || still) return undefined;
    look();
    const timer = setInterval(look, LOOK_EVERY_MS);
    return () => clearInterval(timer);
  }, [waiting, still, look]);
  useEffect(() => {
    // Reduce Motion: the plain width below, no glide at all. Waiting: held at 0.
    if (still || waiting) return undefined;
    const first = slideNext.current && slideIn;
    slideNext.current = false;
    const run = Animated.timing(shown, { toValue: value, ...(first ? SLIDE : GLIDE), useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [value, still, waiting, slideIn, shown]);
  const barWidth = shown.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const laidOut = (event: LayoutChangeEvent) => {
    if (onLayout) onLayout(event);
    if (waiting && !still) look();
  };
  return (
    <View
      ref={ box }
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={ label || 'Progress' }
      accessibilityValue={ { min: 0, max: 100, now: value, text: valueText || progressValueText(value, status, { format, locale, statusLabel }) } }
      // A block on the web (a div): the whole width of what holds it, where a stacked React Native child keeps its own.
      style={ [{ alignSelf: 'stretch' }, style] }
      onLayout={ laidOut }
      { ...restProps }
    >
      { head ? (
        <View style={ { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 } }>
          { label && !hideLabel ? <RNText style={ [caption, face('sans', '500', fonts), { color: colors.text }] }>{ label }</RNText> : null }
          { showValue ? (
            <View style={ { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' } }>
              { meaning.icon ? <Icon name={ meaning.icon } size={ iconBesideWords(caption.fontSize ?? 14).box } color={ valueColor } /> : null }
              { meaning.word ? <RNText style={ [caption, { color: valueColor, fontVariant: ['tabular-nums'] }] }>{ progressStatusWord(status, statusLabel) }</RNText> : null }
              <RNText style={ [caption, valueFace, { color: valueColor, fontVariant: ['tabular-nums'] }] }>{ progressPercentText(value, format, locale) }</RNText>
            </View>
          ) : null }
        </View>
      ) : null }
      <View style={ { height: HEIGHT[size], borderRadius: corner(RADIUS, themeLook), backgroundColor: colors.surface, overflow: 'hidden' } }>
        <View style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: corner(RADIUS, themeLook), borderWidth: 1, borderColor: colors.border } } />
        <Animated.View style={ { position: 'absolute', top: 0, bottom: 0, left: 0, width: still ? `${value}%` : barWidth, borderRadius: corner(RADIUS, themeLook), overflow: 'hidden', backgroundColor: fade ? fade[1] : solid } }>
          { fade ? (
            // React Native has no CSS gradients: the fade is an SVG's, along the bar's own length as on the web, inside
            // its round ends (the bar clips it). A background (the web's is CSS): testID marks it so for the look check.
            <View testID="nurvus-background" style={ { pointerEvents: 'none', position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } }>
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient id={ fadeId } x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor={ fade[0] } />
                    <Stop offset="1" stopColor={ fade[1] } />
                  </LinearGradient>
                </Defs>
                <Rect x={ 0 } y={ 0 } width="100%" height="100%" fill={ `url(#${fadeId})` } />
              </Svg>
            </View>
          ) : null }
        </Animated.View>
      </View>
    </View>
  );
}
