import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Text as RNText, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { PROGRESS_STATUS, clampPercent, progressValueText, type ProgressStatus } from './shared/progress';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type ProgressSize = 'small' | 'medium' | 'large';
export type { ProgressStatus };

export interface ProgressProps extends Omit<ViewProps, 'children'> {
  /** How far along, 0 to 100. */
  percent?: number;
  /** Bar height. */
  size?: ProgressSize;
  /** The bar color: active (accent), success, warning or critical (danger). With a label or showValue, a status also shows as an icon and a word. */
  status?: ProgressStatus;
  /** What is in progress ("Uploading"): shown above the bar, and its name for screen readers. */
  label?: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Shows the percent (and the status, as an icon and a word) at the right, above the bar. */
  showValue?: boolean;
  /** What screen readers say for the value, instead of "40%" (e.g. "3 of 8 files"). */
  valueText?: string;
  /** React Native styles for the whole, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Progress.scss: the track 4, 6 or 8 tall with 12 corners, the surface colour with a hairline edge inside it (so an
// empty track shows on any background), the bar over it; above, the label (caption, 500) and the value (caption,
// muted, or the status colour; all of it tabular figures), 8 apart and centred, 4 above the track. The bar's width glides
// to each new share over 0.3s on the web's curve (0.2, 0.8, 0.2, 1); with less motion asked for, it steps.
const HEIGHT: Record<ProgressSize, number> = { small: 4, medium: 6, large: 8 };
const RADIUS = 12;
const GLIDE = { duration: 300, easing: Easing.bezier(0.2, 0.8, 0.2, 1) };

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
  label,
  hideLabel = false,
  showValue = false,
  valueText,
  style,
  ...restProps
}: ProgressProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const value = clampPercent(percent);
  const meaning = PROGRESS_STATUS[status] || PROGRESS_STATUS.active;
  const head = (label && !hideLabel) || showValue;
  const caption = typeStyle('caption', width, fonts);
  const fill = status === 'success' ? colors.success : status === 'warning' ? colors.warning : status === 'critical' ? colors.danger : colors['accent-fill'];
  const valueColor = status === 'active' ? colors['text-muted'] : fill;
  // The bar glides to each new share (Progress.scss); Reduce Motion: it steps (the web's transition: none).
  const shown = useRef(new Animated.Value(value)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setStill(on); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    // Reduce Motion: the plain width below, no glide at all.
    if (still) return undefined;
    const run = Animated.timing(shown, { toValue: value, ...GLIDE, useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [value, still, shown]);
  const barWidth = shown.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={ label || 'Progress' }
      accessibilityValue={ { min: 0, max: 100, now: value, text: valueText || progressValueText(value, status) } }
      // A block on the web (a div): the whole width of what holds it, where a stacked React Native child keeps its own.
      style={ [{ alignSelf: 'stretch' }, style] }
      { ...restProps }
    >
      { head ? (
        <View style={ { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 } }>
          { label && !hideLabel ? <RNText style={ [caption, face('sans', '500', fonts), { color: colors.text }] }>{ label }</RNText> : null }
          { showValue ? (
            <View style={ { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' } }>
              { meaning.icon ? <Icon name={ meaning.icon } size={ caption.fontSize } color={ valueColor } /> : null }
              { meaning.word ? <RNText style={ [caption, { color: valueColor, fontVariant: ['tabular-nums'] }] }>{ meaning.word }</RNText> : null }
              <RNText style={ [caption, { color: valueColor, fontVariant: ['tabular-nums'] }] }>{ `${value}%` }</RNText>
            </View>
          ) : null }
        </View>
      ) : null }
      <View style={ { height: HEIGHT[size], borderRadius: RADIUS, backgroundColor: colors.surface, overflow: 'hidden' } }>
        <View style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: RADIUS, borderWidth: 1, borderColor: colors.border } } />
        <Animated.View style={ { position: 'absolute', top: 0, bottom: 0, left: 0, width: still ? `${value}%` : barWidth, borderRadius: RADIUS, backgroundColor: fill } } />
      </View>
    </View>
  );
}
