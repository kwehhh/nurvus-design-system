import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { useStill } from './still';

// One window, a new thing in it (the web's src/windowSwap.ts, from the same numbers: shared/motion.json,
// windowSwap.slide): what a Modal or a Sheet holds is swapped for something else while the window and the dimmed page
// behind it stay. What it held slides out one way as it fades while what comes slides in from the other, each 40% of
// its own width, in 0.25s on the curve a Sidebar slides on; the two fades add up to one, so the window is never
// empty; the box goes from the size it had to the size it wants now over the same time. The dimmed page is not
// touched. When the phone asks for less motion the new content is there at once.

/** How the content changes: it slides (the default), or it is simply there. */
export type SwapMotion = 'slide' | 'none';
/** Which side the new content comes in from: the end (right, where a page reads left to right) or the start. */
export type SwapFrom = 'start' | 'end';

const SLIDE = motion.windowSwap.slide;
/** The swap's numbers, as the web's WINDOW_SWAP. */
export const WINDOW_SWAP = { ms: SLIDE.ms, easing: SLIDE.easing, share: SLIDE.from.translateX, fromOpacity: SLIDE.from.opacity };
const EASE = Easing.bezier(...(SLIDE.easing as [number, number, number, number]));

interface Leaving<C> {
  key: string | number;
  content: C;
  sign: 1 | -1;
  boxWidth: number;
  boxHeight: number;
  paneWidth: number;
  paneHeight: number;
}

export interface WindowSwap<C> {
  /** What it held, while it plays its way out: draw it in `leavingStyle`, out of a press's and a screen reader's reach. */
  leaving: { key: string | number; content: C } | null;
  /** On the window's box: its size while the swap runs (nothing at rest). */
  boxStyle: Animated.WithAnimatedObject<ViewStyle> | null;
  /** On a row over the box for the pane that leaves: out of the flow, sliding away as it fades. Give it its `top` in the box. */
  leavingStyle: Animated.WithAnimatedObject<ViewStyle> | null;
  /** On the pane that leaves, inside that row: the size it had. */
  leavingSize: ViewStyle | null;
  /** On the pane that holds the content: sliding in as it fades in while the swap runs (nothing at rest). */
  arrivingStyle: Animated.WithAnimatedObject<ViewStyle> | null;
  /** The box's onLayout and the pane's: the sizes the next swap starts from. */
  onBoxLayout: (e: LayoutChangeEvent) => void;
  onPaneLayout: (e: LayoutChangeEvent) => void;
}

/**
 * A Modal's and a Sheet's contentKey on a phone. `content` is whatever the window needs to draw a pane again; `frame`
 * is the room its panes do not take in the box, down and across (its padding, its edges, a sheet's handle), `most` the
 * tallest the box may be, and `wide` the width it will have (a Modal whose size changes with its content), so the
 * size it goes to is known before it is drawn there. `name` is said to a screen reader once the content has changed.
 */
export function useWindowSwap<C>(
  contentKey: string | number | undefined,
  content: C,
  open: boolean,
  swap: SwapMotion,
  swapFrom: SwapFrom,
  room: { frameY: number; frameX: number; most: number; wide?: number; rtl?: boolean },
  name: string | undefined,
): WindowSwap<C> {
  const still = useStill();
  const last = useRef(content);
  const box = useRef({ width: 0, height: 0 });
  const pane = useRef({ width: 0, height: 0 });
  const t = useRef(new Animated.Value(1)).current;
  const [shown, setShown] = useState(contentKey);
  const [leaving, setLeaving] = useState<Leaving<C> | null>(null);
  // The height the arriving pane wants, once it has been laid out: the motion starts then.
  const [want, setWant] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  if (contentKey !== shown) {
    setShown(contentKey);
    const moves = open && contentKey !== undefined && shown !== undefined && swap !== 'none' && !still && box.current.height > 0 && pane.current.height > 0;
    setLeaving(moves ? { key: shown as string | number, content: last.current, sign: (swapFrom === 'end') !== !!room.rtl ? 1 : -1, boxWidth: box.current.width, boxHeight: box.current.height, paneWidth: pane.current.width, paneHeight: pane.current.height } : null);
    setWant(null);
    if (moves) t.setValue(0);
    if (open && contentKey !== undefined && shown !== undefined) setTurn((n) => n + 1);
  }
  useEffect(() => { last.current = content; });

  // The motion: once the new content's own height is known.
  const going = leaving !== null && want !== null;
  useEffect(() => {
    if (!going) return undefined;
    const run = Animated.timing(t, { toValue: 1, duration: WINDOW_SWAP.ms, easing: EASE, useNativeDriver: false });
    run.start(({ finished }) => { if (finished) { setLeaving(null); setWant(null); } });
    return () => run.stop();
  }, [going, turn]); // eslint-disable-line react-hooks/exhaustive-deps
  // Never left half way (a pane that is never laid out again): the new content is simply there.
  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => { t.setValue(1); setLeaving(null); setWant(null); }, WINDOW_SWAP.ms + 400);
    return () => clearTimeout(timer);
  }, [leaving]); // eslint-disable-line react-hooks/exhaustive-deps

  // The new content's name, said once it has changed (the web moves the keyboard to the window, which says it).
  const named = useRef(name);
  named.current = name;
  useEffect(() => {
    if (turn && named.current && Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(named.current);
  }, [turn]);

  const onBoxLayout = (e: LayoutChangeEvent) => { if (!leaving) box.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height }; };
  const onPaneLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (leaving) { if (want === null) setWant(height); return; }
    pane.current = { width, height };
  };

  if (!leaving) return { leaving: null, boxStyle: null, leavingStyle: null, leavingSize: null, arrivingStyle: null, onBoxLayout, onPaneLayout };
  const toWidth = room.wide ?? leaving.boxWidth;
  const toHeight = want === null ? leaving.boxHeight : Math.min(room.most, want + room.frameY);
  const paneWidth = toWidth - room.frameX;
  const along = (from: number, to: number) => t.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  return {
    leaving: { key: leaving.key, content: leaving.content },
    boxStyle: { width: along(leaving.boxWidth, toWidth), height: along(leaving.boxHeight, toHeight), maxWidth: undefined, overflow: 'hidden' },
    leavingStyle: {
      position: 'absolute', left: 0, right: 0, alignItems: 'center', pointerEvents: 'none',
      opacity: along(1, WINDOW_SWAP.fromOpacity),
      transform: [{ translateX: along(0, -leaving.sign * WINDOW_SWAP.share * leaving.paneWidth) }],
    },
    leavingSize: { width: leaving.paneWidth, height: leaving.paneHeight },
    arrivingStyle: {
      width: paneWidth, alignSelf: 'center', flexShrink: 0,
      opacity: along(WINDOW_SWAP.fromOpacity, 1),
      transform: [{ translateX: along(leaving.sign * WINDOW_SWAP.share * paneWidth, 0) }],
    },
    onBoxLayout,
    onPaneLayout,
  };
}
