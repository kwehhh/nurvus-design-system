import React from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import motion from './shared/motion.json';

// Button's, and NavToggle's: the one step by which a button's picture grows.
/**
 * A close button's X (an icon alone, the close icon) grows to 1.25 of its size under the pointer, with the keyboard on
 * it, and while it is pressed (a touch screen has no pointer), then goes back the same way: motion.json `close`, the
 * web's closeGrow.scss. Only the icon moves, so the button's box and its reach keep their size. Nothing moves when the
 * phone asks for less motion.
 */
export default function CloseGrow({ on, children, grow = motion.close.grow }: { on: boolean; children: React.ReactNode; grow?: { ms: number; easing: number[]; scale: number } }) {
  const grown = React.useRef(new Animated.Value(0)).current;
  const [still, setStill] = React.useState(false);
  React.useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (live) setStill(reduce); }).catch(() => {});
    return () => { live = false; };
  }, []);
  React.useEffect(() => {
    const [x1, y1, x2, y2] = grow.easing;
    const run = Animated.timing(grown, { toValue: on && !still ? 1 : 0, duration: grow.ms, easing: Easing.bezier(x1, y1, x2, y2), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => run.stop();
  }, [on, still, grown, grow]);
  return (
    <Animated.View testID="button-close-grow" style={ { transform: [{ scale: grown.interpolate({ inputRange: [0, 1], outputRange: [1, grow.scale] }) }] } }>
      { children }
    </Animated.View>
  );
}
