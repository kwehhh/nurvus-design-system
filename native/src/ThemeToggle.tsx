import React from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Button, { type ButtonSize } from './Button';
import Icon from './Icon';
import { iconLook } from './shared/iconLook';
import metrics from './shared/metrics.json';
import motion from './shared/motion.json';

export interface ThemeToggleProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Whether the dark side is showing: the moon. Off, the sun. Your app keeps it, and sets its own theme. */
  dark: boolean;
  /** Called with the side to go to (true: dark) on a press. Set your theme there, and pass the new `dark` back. */
  onChange?: (dark: boolean) => void;
  /** Its name, for screen readers: with its role they hear "Dark mode, switch, off". */
  label?: string;
  /** Its size, a Button's: a square of 56, 48, 40, 32 or 24. */
  size?: ButtonSize;
  /** The sun and moon drawn at another size than their own 20 (16 on mini), in px, as a Button's `iconSize`. They keep the set's own line and the square stays its size's. */
  iconSize?: number;
  /** Whether the sun and moon grow a little (1.15, in 0.2s) while pressed (and under a pointer or the keyboard on the web), as an icon-alone ghost Button's icon. On unless turned off. As @nurvus/ui's. */
  iconGrow?: boolean;
  /** A second action when it is held, as a Button's `onHold`: held `holdTime` (1 s), onHold runs, and a ring fills round it from 0.3 s; letting go after it does not also switch. For an app with more than two themes: the hold opens them all. A shortcut, never the only way. */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 unless set. */
  holdTime?: number;
  /** React Native styles for the button, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

// How the two swap (shared/motion.json, themeToggle, as ThemeToggle.scss): a quarter turn and half the size in 0.5 s,
// the fade in 0.3 s.
const { turn: TURN, fade: FADE } = motion.themeToggle;
const bezier = (e: number[]) => Easing.bezier(e[0], e[1], e[2], e[3]);

/**
 * The light / dark switch: a ghost icon Button showing the sun by day and the moon by night. When `dark` changes the
 * two turn a quarter circle and swap, one shrinking and fading out as the other grows in; at once with Reduce Motion.
 * It is a switch to screen readers ("Dark mode, switch, on"). It does not set the theme: the app does, in onChange
 * (NurvusProvider's `theme`), so it works with any pair of themes. Any other prop goes on the Pressable.
 */
export default function ThemeToggle({
  dark,
  onChange,
  label = 'Dark mode',
  size = 'small',
  iconSize,
  iconGrow = true,
  disabled,
  onPress,
  style,
  ...restProps
}: ThemeToggleProps) {
  const m = metrics.sizes[size];
  const look = iconLook(size, true, iconSize);
  const box = iconSize ?? m.iconAlone;
  // 0: day, 1: night. The turn (and the size) and the fade run side by side, each in its own time.
  const turn = React.useRef(new Animated.Value(dark ? 1 : 0)).current;
  const fade = React.useRef(new Animated.Value(dark ? 1 : 0)).current;
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    const to = dark ? 1 : 0;
    let live = true;
    let run: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((calm) => {
      if (!live) return;
      if (calm) { turn.setValue(to); fade.setValue(to); return; }
      run = Animated.parallel([
        Animated.timing(turn, { toValue: to, duration: TURN.ms, easing: bezier(TURN.easing), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(fade, { toValue: to, duration: FADE.ms, easing: bezier(FADE.easing), useNativeDriver: Platform.OS !== 'web' }),
      ]);
      run.start();
    });
    return () => { live = false; run?.stop(); };
  }, [dark, turn, fade]);

  const layer = (from: number, sign: number): Animated.WithAnimatedObject<ViewStyle> => ({
    position: 'absolute',
    top: 0,
    left: 0,
    // `from`: the side this icon shows on. Off it, it is a quarter turn away (the sun on, the moon back), half its size, see-through.
    opacity: fade.interpolate({ inputRange: [0, 1], outputRange: [from === 0 ? 1 : 0, from === 0 ? 0 : 1] }),
    transform: [
      { rotate: turn.interpolate({ inputRange: [0, 1], outputRange: from === 0 ? ['0deg', `${sign * TURN.degrees}deg`] : [`${sign * TURN.degrees}deg`, '0deg'] }) },
      { scale: turn.interpolate({ inputRange: [0, 1], outputRange: from === 0 ? [1, TURN.scale] : [TURN.scale, 1] }) },
    ],
  });

  return (
    <Button
      type="ghost"
      size={ size }
      iconGrow={ iconGrow }
      disabled={ disabled }
      accessibilityRole="switch"
      accessibilityLabel={ label }
      accessibilityState={ { checked: dark, disabled: !!disabled } }
      // The web's name for the same state (React Native 0.76+ reads it; react-native-web writes it on the button).
      aria-checked={ dark }
      { ...restProps }
      onPress={ (event) => {
        onPress?.(event);
        onChange?.(!dark);
      } }
      style={ [{ width: m.height, paddingHorizontal: 0 }, style] }
    >
      <View style={ { width: box, height: box } } aria-hidden>
        <Animated.View style={ layer(0, 1) }><Icon name="sun" { ...look } /></Animated.View>
        <Animated.View style={ layer(1, -1) }><Icon name="moon" { ...look } /></Animated.View>
      </View>
    </Button>
  );
}
