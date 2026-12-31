import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useStill } from './still';

export interface CollapseProps extends Omit<ViewProps, 'children'> {
  /** Whether what it holds shows. */
  open: boolean;
  /** The curve it moves on, a cubic-bezier's four numbers, when it is not CSS's `ease`: a Divider that folds passes the web's own (motion.json, fold.section). */
  easing?: readonly [number, number, number, number];
  /** What opens and shuts. Put the space above it inside (its own padding), not between it and what comes before, or that space jumps in at once. */
  children?: React.ReactNode;
  /** React Native styles for the box that opens and shuts, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

/**
 * The fold's motion, NURVUS Menu's when a section opens and shuts (Menu.scss: `$menu-speed`, on CSS's `ease`): 0.3s,
 * the height alone, nothing fades. The chevron beside a fold turns in the same time, so the two start and end together.
 */
export const COLLAPSE = { ms: 300, easing: [0.25, 0.1, 0.25, 1] as const };
const EASE = Easing.bezier(...COLLAPSE.easing);

/**
 * What a fold shows and hides, opening and shutting instead of appearing at
 * once: its height runs from 0 to its content's own and back, in 0.3s, and
 * nothing fades (as a Menu's section). Open and at rest it is as tall as
 * what it holds, so what grows inside it grows the page. What it holds is
 * drawn from the press that opens it until it has shut, then leaves the
 * screen and a screen reader's path; from the press that shuts it, a screen
 * reader no longer reads it. When the device asks for less motion it opens
 * and shuts at once.
 */
export default function Collapse({ open, easing, children, style, ...restProps }: CollapseProps) {
  const still = useStill();
  // Drawn from the moment it is asked to open (set while rendering, React's way to follow a prop) until the shut has run.
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  // 0 shut, 1 open.
  const t = useRef(new Animated.Value(open ? 1 : 0)).current;
  const [moving, setMoving] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const was = useRef(open);
  useEffect(() => {
    if (was.current === open) return undefined;
    was.current = open;
    if (still) {
      t.setValue(open ? 1 : 0);
      setMoving(false);
      if (!open) setShown(false);
      return undefined;
    }
    setMoving(true);
    const run = Animated.timing(t, { toValue: open ? 1 : 0, duration: COLLAPSE.ms, easing: easing ? Easing.bezier(...easing) : EASE, useNativeDriver: false });
    run.start(({ finished }) => {
      if (!finished) return;
      setMoving(false);
      if (!open) setShown(false);
    });
    return () => run.stop();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!shown) return null;
  return (
    <Animated.View
      testID="nurvus-collapse"
      aria-hidden={ !open }
      style={ [
        // Open and at rest: its content's own height. Moving: the height being drawn, what is outside it unseen.
        moving || !open ? { overflow: 'hidden', height: height === null ? 0 : t.interpolate({ inputRange: [0, 1], outputRange: [0, height] }) } : null,
        style,
      ] }
      { ...restProps }
    >
      <View onLayout={ (e) => setHeight(e.nativeEvent.layout.height) }>{ children }</View>
    </Animated.View>
  );
}
