import { useEffect, useRef } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { seeThrough } from './color';
import { useStill } from './still';
import { useNurvusTheme } from './theme';

// The fade is a Tooltip's (motion.json, tooltip.show: 0.15s, CSS's "ease"), as the web's line (variables.scss, cut-line).
const { show: FADE } = motion.tooltip;
const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);

export interface CutLineProps {
  /** Whether what scrolls under the head has scrolled: then the line shows. */
  shown: boolean;
  /** Its place (the room it takes back above it, how far in from the sides). */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * The line where what scrolls is cut, under a head that stays (a Sheet's, a Modal's): a hairline in the border colour
 * once what the window holds has scrolled, clear at its top. Always 1 tall, so showing it moves nothing. It fades in
 * and out in 0.15s, and at once when the phone asks for less motion. The same rule as the web's.
 */
export default function CutLine({ shown, style, testID }: CutLineProps) {
  const { colors } = useNurvusTheme();
  const still = useStill();
  const t = useRef(new Animated.Value(shown ? 1 : 0)).current;
  useEffect(() => {
    if (still) { t.setValue(shown ? 1 : 0); return undefined; }
    const fade = Animated.timing(t, { toValue: shown ? 1 : 0, duration: FADE.ms, easing: EASE, useNativeDriver: false });
    fade.start();
    return () => fade.stop();
  }, [shown, still, t]);
  const color = t.interpolate({ inputRange: [0, 1], outputRange: [seeThrough(colors.border, 0), seeThrough(colors.border, 1)] });
  return <Animated.View testID={ testID } style={ [{ height: 1, backgroundColor: color }, style] } />;
}
