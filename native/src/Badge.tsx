import React, { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { seeThrough } from './color';
import { badgeText } from './shared/badgeText';
import { InheritContext, face, useNurvusFonts, useNurvusTheme } from './theme';

export { badgeText };

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning';

export interface BadgeProps extends Omit<ViewProps, 'children'> {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is), so it never grows past three characters. */
  max?: number;
  /** neutral: a quiet count after a label ("In progress 4"). accent, danger, success or warning: a filled count that asks to be seen (waiting, unread, done, held up). When it is pinned to something and you give no tone, it is danger; pinned and neutral, it is filled in the muted text colour. */
  tone?: BadgeTone;
  /** What the number means, for screen readers ("3 unread messages"), when nothing beside it says so. Read instead of the bare number. */
  label?: string;
  /** Something to pin the badge to, such as an Icon: the badge sits on its top-right corner and is hidden while the count is 0. Without it the badge sits in the line, after the text. */
  children?: React.ReactNode;
  /** React Native styles for the pill, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Badge.scss: 20 tall, as wide as its number (a circle for one digit), 4 at the sides, Tag's 12/18 type at 600 with
// figures of one width; pinned, a 2px ring of the colour behind it.
const SIZE = 20;
const RING = 2;
// Pinned: its bottom-left corner, ring included, this far over the top-right corner of what it is pinned to, so a wider
// number grows outward (Badge.scss; John, 20 Dec 2026: "B: small fixed overlap").
const OVERLAP = 8;
const LABEL: TextStyle = { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] };
// How a pinned badge comes in (shared/motion.json, badge, as Badge.scss): fades in and grows from half its size.
const { in: IN, reducedMotion: CALM } = motion.badge;

/** A pinned badge's way in, from the moment it shows: 0 → 1, and whether the phone asks for less motion. */
function useComingIn() {
  const shown = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    let run: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((calm) => {
      if (!live) return;
      setStill(calm);
      const [a, b, c, d] = IN.easing;
      run = Animated.timing(shown, { toValue: 1, duration: calm ? CALM.inMs : IN.ms, easing: calm ? Easing.linear : Easing.bezier(a, b, c, d), useNativeDriver: Platform.OS !== 'web' });
      run.start();
    });
    return () => { live = false; run?.stop(); };
  }, [shown]);
  const scale = shown.interpolate({ inputRange: [0, 1], outputRange: [IN.from.scale, 1] });
  return { opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [IN.from.opacity, 1] }), transform: still ? [] : [{ scale }] };
}

/** A pinned pill: it comes in as it mounts, that is when its count first shows. */
function ComingIn({ style, children, ...rest }: ViewProps) {
  const look = useComingIn();
  return <Animated.View style={ [style, look] } { ...rest }>{ children }</Animated.View>;
}

/**
 * A number in a small pill: how many there are. Beside a label it is quiet ("In progress 4", inside a Button); pinned
 * to an icon it is filled, and says something is waiting ("Messages", with 2 on its corner). Inside a primary Button a
 * neutral badge turns over (the button's words colour as its fill), so it stays a pill on the accent.
 */
export default function Badge({ count, max = 99, tone, label, children, style, ...restProps }: BadgeProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Inside a Button: its turn (on a primary or ink fill), and its words' type, which says it is in a Button's row.
  const { badge: turn, text: inButton } = useContext(InheritContext);
  const [width, setWidth] = useState(SIZE + RING * 2);
  const pinned = children !== undefined && children !== null;
  if (pinned && count <= 0) return <>{ children }</>;

  const look = tone ?? (pinned ? 'danger' : 'neutral');
  const [fill, ink] =
    look === 'accent' ? [colors['accent-fill'], colors['on-accent']]
      : look === 'danger' ? [colors.danger, colors.bg]
        : look === 'success' ? [colors.success, colors.bg]
          : look === 'warning' ? [colors.warning, colors.bg]
            : pinned ? [colors['text-muted'], colors.bg]
        : turn === 'on-primary' ? [colors['on-accent'], colors['accent-fill']]
          : turn === 'on-ink' ? [colors.bg, colors.text]
            : [seeThrough(colors.text, 0.12), colors.text];
  const a11y = label ? { accessible: true, accessibilityLabel: label } : null;

  const Pill = pinned ? ComingIn : View;
  const pill = (
    <Pill
      style={ [
        { minWidth: SIZE, height: SIZE, paddingHorizontal: 4, borderRadius: SIZE / 2, backgroundColor: fill, alignItems: 'center', justifyContent: 'center' },
        pinned ? { position: 'absolute', top: -(SIZE + RING * 2 - OVERLAP), right: -(width - OVERLAP), transformOrigin: '0% 100%', borderWidth: RING, borderColor: colors.bg, minWidth: SIZE + RING * 2, height: SIZE + RING * 2, borderRadius: SIZE / 2 + RING, pointerEvents: 'none' } : { alignSelf: inButton ? 'center' : 'flex-start' },
        style,
      ] }
      onLayout={ pinned ? (e) => setWidth(e.nativeEvent.layout.width) : undefined }
      { ...a11y }
      { ...restProps }
    >
      <RNText style={ [LABEL, face('sans', '600', fonts), { color: ink }] } { ...(label ? { importantForAccessibility: 'no' as const } : null) }>
        { badgeText(count, max) }
      </RNText>
    </Pill>
  );

  return pinned ? (
    <View style={ { position: 'relative', alignSelf: 'flex-start' } }>
      { children }
      { pill }
    </View>
  ) : pill;
}
