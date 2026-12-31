import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import CloseGrow from './IconGrow';
import Svg, { Rect } from 'react-native-svg';
import { seeThrough } from './color';
import motion from './shared/motion.json';
import { useStill } from './still';
import { corner, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export type NavToggleMorph = 'slide' | 'cross' | 'squeeze' | 'elastic' | 'spin' | 'arrow' | 'chevron' | 'collapse';

export interface NavToggleProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Whether the navigation it controls is showing. */
  open: boolean;
  /** 'hamburger' (three bars, for a menu that covers the page) or 'sidebar' (a window with a side pane, for a sidebar beside the page). */
  variant?: 'hamburger' | 'sidebar';
  /** Hamburger: how the bars change while open. 'slide' (default): a cross, the middle bar sliding out to the left. */
  morph?: NavToggleMorph;
  /** Hamburger: three bars of one length, or 'asymmetric' (long, short, middle) that line up when pointed at or open. */
  lines?: 'even' | 'asymmetric';
  /** What it shows and hides, for its name: "Show navigation" / "Hide navigation". */
  label?: string;
  /** The id of the navigation it controls (aria-controls). */
  controls?: string;
  /** Whether its picture grows a little (1.15, in 0.2s) while pressed (and under a pointer or the keyboard on the web), as an icon-alone ghost Button's icon. On unless turned off. As @nurvus/ui's. */
  iconGrow?: boolean;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// NavToggle.scss: a 32 square, corners 10, no fill; under the pointer (and under a finger) the text's wash at 8% and
// the accent for its lines; a keyboard's focus the accent ring, 2 wide and 2 out. To a finger it reaches 44.
// The hamburger: three 2 bars in an 18 by 14 box, 6 apart. The sidebar icon: a 20 drawing on a 24 grid, a window
// (x 2.5, y 4, 19 by 16, corners 2.5, a 2 line) whose pane (x 4, y 5.5, 5 by 13, at 30%) fills while the sidebar shows
// and shrinks to 12% as its divider (x 10) slides 4 left and fades to 55% when it hides.
const SLIDE = motion.sidebar.slide;
const NAV_EASE = Easing.bezier(SLIDE.easing[0], SLIDE.easing[1], SLIDE.easing[2], SLIDE.easing[3]);
const BOX = { width: 18, height: 14 };
const GAP = 6;
const SIZE = 20;
const U = SIZE / 24;

/** How long a morph takes, and on what curve: the sidebar's own (0.25s), except the two with their own. */
const PACE: Partial<Record<NavToggleMorph, { ms: number; easing: (t: number) => number }>> = {
  // The outer bars close in on the middle (0.12s), then turn (0.12s); back, they turn first.
  squeeze: { ms: 240, easing: Easing.linear },
  // A spring that swings past and settles.
  elastic: { ms: 500, easing: Easing.bezier(0.68, -0.55, 0.265, 1.55) },
};
/** The bars' lengths, as shares of the box: at rest (asymmetric: long, short, middle), and open (an arrow's and a chevron's head). */
const REST = { even: [1, 1, 1], asymmetric: [1, 0.62, 0.82] };
const HEAD: Partial<Record<NavToggleMorph, number[]>> = { arrow: [0.55, 1, 0.55], chevron: [0.5, 1, 0.5] };
/** The morphs whose bars turn about their left end; the rest turn about their middle. */
const FROM_LEFT: NavToggleMorph[] = ['arrow', 'chevron'];

type Styles = Animated.WithAnimatedObject<ViewStyle>;

/** What each bar is while open, as styles on `p` (0 shut, 1 open). */
function barsOf(morph: NavToggleMorph, p: Animated.Value): [Styles, Styles, Styles] {
  const to = (v: number) => p.interpolate({ inputRange: [0, 1], outputRange: [0, v] });
  const turn = (deg: number) => p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${deg}deg`] });
  const fade = (by = 1) => p.interpolate({ inputRange: [0, by], outputRange: [1, 0], extrapolate: 'clamp' });
  const thin = (v: number) => p.interpolate({ inputRange: [0, 1], outputRange: [1, v], extrapolate: 'clamp' });
  const cross = (deg: number): [Styles, Styles] => [
    { transform: [{ translateY: to(GAP) }, { rotate: turn(deg) }] },
    { transform: [{ translateY: to(-GAP) }, { rotate: turn(-deg) }] },
  ];
  switch (morph) {
    case 'cross':
    case 'spin': {
      const [top, bottom] = cross(45);
      return [top, { opacity: fade(), transform: [{ scaleX: thin(0.2) }] }, bottom];
    }
    case 'squeeze': {
      const near = (v: number) => p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, v, v], easing: Easing.ease });
      const then = (deg: number) => p.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '0deg', `${deg}deg`], easing: Easing.ease });
      return [
        { transform: [{ translateY: near(GAP) }, { rotate: then(45) }] },
        { opacity: fade(0.42) },
        { transform: [{ translateY: near(-GAP) }, { rotate: then(-45) }] },
      ];
    }
    case 'elastic': {
      const [top, bottom] = cross(135);
      return [top, { opacity: fade(0.4), transform: [{ scaleX: thin(0) }] }, bottom];
    }
    case 'arrow':
      return [
        { transform: [{ translateY: to(GAP) }, { rotate: turn(-45) }] },
        {},
        { transform: [{ translateY: to(-GAP) }, { rotate: turn(45) }] },
      ];
    case 'chevron':
      return [
        { transform: [{ translateX: to(4) }, { translateY: to(GAP) }, { rotate: turn(-45) }] },
        { opacity: fade(), transform: [{ scaleX: thin(0.2) }] },
        { transform: [{ translateX: to(4) }, { translateY: to(-GAP) }, { rotate: turn(45) }] },
      ];
    case 'collapse':
      return [{ transform: [{ translateY: to(GAP) }] }, {}, { transform: [{ translateY: to(-GAP) }] }];
    case 'slide':
    default: {
      const [top, bottom] = cross(45);
      // The middle bar slides out to the left and fades, in 0.15s of the 0.25.
      return [top, { opacity: fade(0.6), transform: [{ translateX: p.interpolate({ inputRange: [0, 0.6], outputRange: [0, -10], extrapolate: 'clamp' }) }] }, bottom];
    }
  }
}

/**
 * The button that shows and hides navigation. Two looks: the hamburger, whose
 * bars move into another shape while the navigation is open (eight morphs),
 * and the sidebar icon, a window whose side pane fills while the sidebar shows
 * and empties as its divider slides away. The shapes move, they aren't
 * swapped; at once when the device asks for less motion. It says what it does
 * ("Hide navigation") and whether it is open (expanded).
 */
export default function NavToggle({
  open,
  variant = 'hamburger',
  morph = 'slide',
  lines = 'even',
  label = 'navigation',
  controls,
  iconGrow = true,
  style,
  onHoverIn,
  onHoverOut,
  ...restProps
}: NavToggleProps) {
  const { colors, look } = useNurvusTheme();
  const still = useStill();
  const sidebar = variant === 'sidebar';
  const [hovered, setHovered] = useState(false);
  // 0 shut, 1 open: every shape is drawn from it.
  const p = useRef(new Animated.Value(open ? 1 : 0)).current;
  // Spin turns the whole drawing half a circle, a little slower (0.35s).
  const spun = useRef(new Animated.Value(open ? 1 : 0)).current;
  const lengths = (HEAD[morph] && open ? HEAD[morph] : open || hovered ? REST.even : REST[lines]) as number[];
  const widths = useRef(lengths.map((share) => new Animated.Value(share * BOX.width))).current;

  useEffect(() => {
    const pace = (!sidebar && PACE[morph]) || { ms: SLIDE.ms, easing: NAV_EASE };
    if (still) {
      p.setValue(open ? 1 : 0);
      spun.setValue(open ? 1 : 0);
      return undefined;
    }
    const run = Animated.parallel([
      Animated.timing(p, { toValue: open ? 1 : 0, duration: pace.ms, easing: pace.easing, useNativeDriver: false }),
      Animated.timing(spun, { toValue: open ? 1 : 0, duration: 350, easing: NAV_EASE, useNativeDriver: false }),
    ]);
    run.start();
    return () => run.stop();
  }, [open, still]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (still) {
      widths.forEach((w, i) => w.setValue(lengths[i] * BOX.width));
      return undefined;
    }
    const run = Animated.parallel(widths.map((w, i) => Animated.timing(w, { toValue: lengths[i] * BOX.width, duration: SLIDE.ms, easing: NAV_EASE, useNativeDriver: false })));
    run.start();
    return () => run.stop();
  }, [lengths.join(), still]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Pressable
      testID="nurvus-nav-toggle"
      accessibilityRole="button"
      accessibilityLabel={ `${open ? 'Hide' : 'Show'} ${label}` }
      accessibilityState={ { expanded: open } }
      aria-expanded={ open }
      { ...(Platform.OS === 'web' && controls ? { 'aria-controls': controls } as object : null) }
      // 32 to the eye, 44 to a finger.
      hitSlop={ touch() ? 6 : undefined }
      onHoverIn={ (e) => {
        setHovered(true);
        onHoverIn?.(e);
      } }
      onHoverOut={ (e) => {
        setHovered(false);
        onHoverOut?.(e);
      } }
      style={ (state) => {
        const { focused } = state as typeof state & { focused?: boolean };
        return [
          { width: 32, height: 32, alignSelf: 'flex-start', flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: corner(10, look), backgroundColor: hovered || state.pressed ? seeThrough(colors.text, 0.08) : 'transparent' },
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
          style,
        ];
      } }
      { ...restProps }
    >
      { (state) => {
        const ink = hovered || state.pressed ? colors.accent : colors.text;
        // iconGrow: the picture grows by the icon button's step while pressed, under a pointer or with the keyboard on it.
        const grown = iconGrow && !restProps.disabled && (hovered || state.pressed || byKeys((state as typeof state & { focused?: boolean }).focused));
        if (sidebar) {
          return (
            <CloseGrow grow={ motion.iconButton.grow } on={ grown }>
            <View aria-hidden style={ { width: SIZE, height: SIZE } }>
              <Svg width={ SIZE } height={ SIZE } viewBox="0 0 24 24" style={ { position: 'absolute' } }>
                <Rect x={ 2.5 } y={ 4 } width={ 19 } height={ 16 } rx={ 2.5 } fill="none" stroke={ ink } strokeWidth={ 2 } strokeLinejoin="round" />
              </Svg>
              { /* The pane: it shrinks from its left edge. */ }
              <Animated.View
                style={ {
                  position: 'absolute', left: 4 * U, top: 5.5 * U, width: 5 * U, height: 13 * U, borderRadius: 0.5 * U, backgroundColor: ink, transformOrigin: 'left center',
                  opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3], extrapolate: 'clamp' }),
                  transform: [{ scaleX: p.interpolate({ inputRange: [0, 1], outputRange: [0.12, 1] }) }],
                } }
              />
              { /* The divider: a 2 line with round ends, from the window's top edge to its foot. */ }
              <Animated.View
                style={ {
                  position: 'absolute', left: 9 * U, top: 3 * U, width: 2 * U, height: 18 * U, borderRadius: U, backgroundColor: ink,
                  opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1], extrapolate: 'clamp' }),
                  transform: [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [-4 * U, 0] }) }],
                } }
              />
            </View>
            </CloseGrow>
          );
        }
        const bars = barsOf(morph, p);
        const origin = FROM_LEFT.includes(morph) ? 'left center' : 'center';
        return (
          <CloseGrow grow={ motion.iconButton.grow } on={ grown }>
          <Animated.View aria-hidden style={ [BOX, morph === 'spin' ? { transform: [{ rotate: spun.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] } : null] }>
            { bars.map((bar, i) => (
              <Animated.View
                key={ i }
                style={ [{ position: 'absolute', left: 0, top: i * GAP, height: 2, width: widths[i], borderRadius: 1, backgroundColor: ink, transformOrigin: origin }, bar] }
              />
            )) }
          </Animated.View>
          </CloseGrow>
        );
      } }
    </Pressable>
  );
}
