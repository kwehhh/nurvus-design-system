import { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, Platform, View, useWindowDimensions, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { seeThrough } from './color';
import motion from './shared/motion.json';
import { useStill } from './still';
import { corner, typeStyle, useNurvusTheme } from './theme';

/** What loads where the block is: a title, a line of body text, a caption, a medium Button, a picture or a face. */
export type SkeletonKind = 'title' | 'body' | 'caption' | 'button' | 'picture' | 'face';
/** How the block moves: a band of light on a slow pulse (both), the band alone, or the pulse alone. */
export type SkeletonLook = 'combined' | 'sheen' | 'pulse';

export interface SkeletonProps extends Omit<ViewProps, 'children'> {
  /** What loads there, so the block is its size: a line of `title` (its 28 line, a block of 20), `body` (24, 16) or `caption` (20, 12) text, a medium `button` (40, rounded 12), a `picture` (a square, rounded 8) or a `face` (a circle). */
  kind?: SkeletonKind;
  /** How it moves: `combined`, a band of light crossing every 3.2 s on a slow pulse; `sheen`, the band alone; `pulse`, the block breathing to 70% of itself and back every 3 s. Each holds still when the system asks for less motion. */
  look?: SkeletonLook;
  /** How wide a line or a button is: a percent of the space (a number) or any CSS width. A line fills its row, a button is 6rem. Vary it from line to line, so the lines read as text to come. */
  width?: number | string;
  /** A picture's or a face's width and height: pixels (a number) or any CSS length. A picture is 64, a face 40. */
  size?: number | string;
  /** React Native styles for the room the block takes, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

const { sheen: SHEEN, breathe: BREATHE } = motion.skeleton;
/** Skeleton.scss: the band is 18rem wide; it crosses in the first three quarters of its time, then rests. */
const BAND = 288;
const CROSSING = 0.75;
/** The pulse: the block at 70% of itself halfway through. */
const LOW = 0.7;
const native = Platform.OS !== 'web';

/**
 * One clock for every block on the screen (the web's band is fixed to the window, and its pulse starts with the page):
 * `sheen` runs 0 to 1 as the band crosses, then rests; `breathe` 0 to 1 and back. It ticks while a block that moves
 * is drawn, and stops with the last one.
 */
const clock = { sheen: new Animated.Value(0), breathe: new Animated.Value(0), blocks: 0, run: null as Animated.CompositeAnimation | null };
function tick(): () => void {
  clock.blocks += 1;
  if (clock.blocks === 1) {
    const [a, b, c, d] = SHEEN.easing;
    const half = BREATHE.ms / 2;
    const inOut = Easing.bezier(0.42, 0, 0.58, 1); // CSS ease-in-out, between each pair of keyframes
    clock.run = Animated.parallel([
      Animated.loop(Animated.sequence([
        Animated.timing(clock.sheen, { toValue: 1, duration: SHEEN.ms * CROSSING, easing: Easing.bezier(a, b, c, d), useNativeDriver: native }),
        Animated.delay(SHEEN.ms * (1 - CROSSING)),
      ])),
      Animated.loop(Animated.sequence([
        Animated.timing(clock.breathe, { toValue: 1, duration: half, easing: inOut, useNativeDriver: native }),
        Animated.timing(clock.breathe, { toValue: 0, duration: half, easing: inOut, useNativeDriver: native }),
      ])),
    ]);
    clock.run.start();
  }
  return () => {
    clock.blocks -= 1;
    if (clock.blocks === 0) {
      clock.run?.stop();
      clock.run = null;
      clock.sheen.setValue(0);
      clock.breathe.setValue(0);
    }
  };
}

/** A CSS length as React Native takes it: a number is `unit` ('%' or px); '60%' stays; '6rem' is 96; '160px' is 160. */
const length = (v: number | string | undefined, unit: '%' | 'px'): DimensionValue | undefined => {
  if (v === undefined) return undefined;
  if (typeof v === 'number') return unit === '%' ? `${v}%` : v;
  if (v.trim().endsWith('%')) return v.trim() as DimensionValue;
  const n = parseFloat(v);
  if (Number.isNaN(n)) return undefined;
  return v.trim().endsWith('rem') ? n * 16 : n;
};

/** The band of light: the accent at 14% in the middle, nothing at its edges. */
function Band({ color }: { color: string }) {
  // One gradient per block: an svg id is page-wide on the web, and React's ids carry punctuation a url(#…) may not.
  const id = `nurvus-skeleton-band-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return (
    <Svg width={ BAND } height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={ id } x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={ color } stopOpacity={ 0 } />
          <Stop offset="0.5" stopColor={ color } stopOpacity={ 0.14 } />
          <Stop offset="1" stopColor={ color } stopOpacity={ 0 } />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={ `url(#${id})` } />
    </Svg>
  );
}

// Skeleton.scss: the part is the room the thing takes (a line of text is its whole line); the block is drawn in it, a
// line's 4 above and below left clear, corners 4, so lines stack as text does and nothing moves when the words arrive.
// The tint is the accent at 10% over whatever is under it. A medium Button (6rem by 40, corners 12), a picture (64,
// corners 8) and a face (40, round) are the whole box.
/**
 * Where something will be while it loads: a block the size of what comes, a
 * tint of the accent (10%) that moves. The band of light is placed in the
 * window, not in the block, so every block on the screen is lit by the same
 * band at the same moment.
 *
 * Hidden from screen readers: say what is loading once, on the region the
 * blocks fill (aria-busy, and one status), not once per block.
 */
export default function Skeleton({ kind = 'body', look = 'combined', width, size, style, ...restProps }: SkeletonProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const { width: windowWidth } = useWindowDimensions();
  const still = useStill();
  const node = useRef<View>(null);
  const [left, setLeft] = useState(0);
  const moving = !still;
  const sheen = moving && look !== 'pulse';
  const pulse = moving && look !== 'sheen';
  useEffect(() => (moving ? tick() : undefined), [moving]);

  const square = kind === 'picture' || kind === 'face';
  const line = kind === 'title' || kind === 'body' || kind === 'caption';
  const side = length(size, 'px') ?? (kind === 'picture' ? 64 : 40);
  const wide = length(width, '%');
  const room: ViewStyle = square
    ? { width: side, height: side, alignSelf: 'flex-start', flexShrink: 0 }
    : kind === 'button'
      ? { width: wide ?? 96, height: 40, alignSelf: 'flex-start', flexShrink: 0 }
      : { height: typeStyle(kind as 'title' | 'body' | 'caption', 0).lineHeight, ...(wide === undefined ? { alignSelf: 'stretch' } : { width: wide }) };
  const radius = kind === 'face' ? 9999 : corner(kind === 'button' ? 12 : kind === 'picture' ? 8 : 4, themeLook);

  return (
    <View
      ref={ node }
      testID="nurvus-skeleton"
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // Its left edge in the window, for the band.
      onLayout={ () => node.current?.measureInWindow((x) => setLeft(x)) }
      style={ [room, style] }
      { ...restProps }
    >
      <Animated.View
        testID="nurvus-skeleton-block"
        style={ [
          { position: 'absolute', top: line ? 4 : 0, bottom: line ? 4 : 0, left: 0, right: 0, borderRadius: radius, overflow: 'hidden', backgroundColor: seeThrough(colors.accent, 0.1) },
          // The pulse fades the whole block, its band with it.
          pulse ? { opacity: clock.breathe.interpolate({ inputRange: [0, 1], outputRange: [1, LOW] }) } : null,
        ] }
      >
        { sheen ? (
          <Animated.View
            testID="nurvus-skeleton-band"
            style={ { position: 'absolute', top: 0, bottom: 0, left: 0, width: BAND, transform: [{ translateX: clock.sheen.interpolate({ inputRange: [0, 1], outputRange: [-BAND - left, windowWidth + BAND - left] }) }] } }
          >
            <Band color={ colors.accent } />
          </Animated.View>
        ) : null }
      </Animated.View>
    </View>
  );
}
