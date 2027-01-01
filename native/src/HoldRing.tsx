import React from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import metrics from './shared/metrics.json';

// Press and hold's ring and its timing, for whatever is held: a Button (onHold) and a Menu's row (an item's onHold).
// The web's styles/hold.scss and useHold.ts; the numbers are Button's metrics.json `hold`.

const RingPath = Animated.createAnimatedComponent(Path);

/**
 * The hold ring (styles/hold.scss's hold-ring): 2px in the accent, drawn from the top middle round to the right as
 * `progress` goes 0 to 1. `out`: how far its outer edge is past the element's. 3, a Button's: 1px out from the button,
 * its corners the button's + 3. 0, a Menu row's: inside the row, its corners the row's.
 */
export function HoldRing({ width, height, radius, color, progress, out = 3 }: { width: number; height: number; radius: number; color: string; progress: Animated.Value; out?: number }) {
  const w = width + 2 * out;
  const h = height + 2 * out;
  // The stroke's middle, 1px in from the ring's outer edge.
  const r = Math.max(0, Math.min(radius + out - 1, (h - 2) / 2));
  const [x0, y0, x1, y1] = [1, 1, w - 1, h - 1];
  const d = `M ${w / 2} ${y0} H ${x1 - r} A ${r} ${r} 0 0 1 ${x1} ${y0 + r} V ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y1 - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`;
  const length = 2 * (w - 2 + h - 2) - (8 - 2 * Math.PI) * r;
  return (
    <View pointerEvents="none" style={ { position: 'absolute', left: -out, top: -out, width: w, height: h } }>
      <Svg width={ w } height={ h }>
        <RingPath
          d={ d }
          fill="none"
          stroke={ color }
          strokeWidth={ 2 }
          strokeDasharray={ [length, length] }
          strokeDashoffset={ progress.interpolate({ inputRange: [0, 1], outputRange: [length, 0] }) }
        />
      </Svg>
    </View>
  );
}

/**
 * onHold on a phone (the web's useHold.ts): Pressable's long press after holdTime, which also keeps the press that
 * follows from running onPress. The ring starts after metrics.hold.ringDelay and fills the time left; with Reduce
 * Motion it is whole at once. Letting go stops it.
 */
export function useHoldRing(on: boolean, holdTime: number) {
  const progress = React.useRef(new Animated.Value(0)).current;
  const [shown, setShown] = React.useState(false);
  const [still, setStill] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const run = React.useRef<Animated.CompositeAnimation | null>(null);
  React.useEffect(() => {
    if (!on) return undefined;
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (live) setStill(reduce); }).catch(() => {});
    return () => { live = false; };
  }, [on]);
  const stop = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    run.current?.stop();
    run.current = null;
    progress.setValue(0);
    setShown(false);
  }, [progress]);
  React.useEffect(() => stop, [stop]);
  const start = React.useCallback(() => {
    stop();
    const { ringDelay } = metrics.hold;
    if (holdTime <= ringDelay) return;
    timer.current = setTimeout(() => {
      setShown(true);
      if (still) { progress.setValue(1); return; }
      run.current = Animated.timing(progress, { toValue: 1, duration: holdTime - ringDelay, easing: Easing.linear, useNativeDriver: false });
      run.current.start();
    }, ringDelay);
  }, [holdTime, still, progress, stop]);
  return { progress, shown, start, stop };
}
