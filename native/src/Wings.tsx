import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { useStill } from './still';
import { corner, useNurvusTheme } from './theme';

// The wings: the chevron of everything that opens under it (a Menu's sections, a Select's button, a Table's rows that
// open, a chart's table), the web's own (styles/wings.scss). Two bars, 6 × 1.5, make ⌄ while closed and ⌃ while open;
// each turns a quarter about its own middle, the two the opposite way from each other, and the arrow rises 2. Its
// time and curve are shared/motion.json's (wings.fold), the one copy the web reads too; when the phone asks for less
// motion it jumps. A chevron that only points where something leads (a row's ›, Previous and Next) is not this one.
const FOLD = motion.wings.fold;
const [X1, Y1, X2, Y2] = FOLD.easing;

/** How long the wings take to fold, in ms. */
export const WINGS_MS: number = FOLD.ms;
/** The wings' curve. */
export const WINGS_EASE = Easing.bezier(X1, Y1, X2, Y2);

/**
 * The two bars at `t` (0 closed, 1 open), for a part that moves something else on the same clock (a Menu's section
 * folds with them): `t` runs evenly, and the wings' curve is put on it here. `at` places their middle in the parent.
 */
export function WingsBars({ t, color, at }: { t: Animated.Value; color: string; at?: ViewStyle }) {
  const { look } = useNurvusTheme();
  const rise = t.interpolate({ inputRange: [0, 1], outputRange: [1, -1], easing: WINGS_EASE });
  const turn = (from: number) => t.interpolate({ inputRange: [0, 1], outputRange: [`${from}deg`, `${-from}deg`], easing: WINGS_EASE });
  const bar: ViewStyle = { position: 'absolute', top: -0.75, left: -3, width: 6, height: 1.5, borderRadius: corner(1.5, look), backgroundColor: color };
  return (
    <View aria-hidden style={ [{ position: 'absolute', top: '50%', width: 0, height: 0, pointerEvents: 'none' }, at] }>
      <Animated.View style={ [bar, { transform: [{ translateY: rise }, { rotate: turn(-45) }, { translateX: 2.5 }] }] } />
      <Animated.View style={ [bar, { transform: [{ translateY: rise }, { rotate: turn(45) }, { translateX: -2.5 }] }] } />
    </View>
  );
}

export interface WingsProps {
  /** Whether what it opens is open: ⌃, else ⌄. */
  open: boolean;
  /** The bars' colour. */
  color: string;
  /** Its box, 6 square where left out (the bars sit in its middle). */
  style?: ViewStyle;
}

/** The chevron of a part that opens something, moving by itself as `open` changes. */
export default function Wings({ open, color, style }: WingsProps) {
  const still = useStill();
  const t = useRef(new Animated.Value(open ? 1 : 0)).current;
  const was = useRef(open);
  useEffect(() => {
    if (was.current === open) return;
    was.current = open;
    if (still) { t.setValue(open ? 1 : 0); return; }
    Animated.timing(t, { toValue: open ? 1 : 0, duration: WINGS_MS, easing: Easing.linear, useNativeDriver: false }).start();
  }, [open, still, t]);
  return (
    <View aria-hidden style={ [{ width: 6, height: 6 }, style] }>
      <WingsBars t={ t } color={ color } at={ { left: '50%' } } />
    </View>
  );
}
