import React, { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { seeThrough } from './color';
import { badgeText, moreLabel } from './shared/badgeText';
import { InheritContext, face, useNurvusFonts, useNurvusTheme } from './theme';

export { badgeText };

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning' | 'info';

export interface BadgeProps extends Omit<ViewProps, 'children'> {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is), so it never grows past three characters. */
  max?: number;
  /** neutral: a quiet count after a label ("In progress 4"). accent, danger, success, warning or info: a filled count that asks to be seen (waiting, unread, done, held up). When it is pinned to something and you give no tone, it is danger; pinned and neutral, it is filled in the muted text colour. */
  tone?: BadgeTone;
  /** A fill of your own, any colour, in place of a tone's. Its number is drawn in white, in every theme (a fixed fill needs a fixed colour on it, where a tone's changes with the theme), so choose a fill that reads 4.5:1 against white. */
  color?: string;
  /** What the number means, for screen readers ("3 unread messages"), when nothing beside it says so. Read instead of the bare number. */
  label?: string;
  /** The count is how many more there are than are shown (3 of 5 pictures: 2 more). It reads "+2", is said as "2 more" unless you give a `label`, and is hidden at 0. */
  more?: boolean;
  /** For sitting on a picture or any busy surface: the pill is filled in the text colour with the page's colour on it, a little larger (24 tall), ringed so it reads on any picture, and placed 8 in from the bottom-right corner of the view that holds it. Hidden at 0. Give a tone to change its fill. Not with children. */
  overlay?: boolean;
  /** The colour of the ring round a pinned badge, or one on a picture: the colour of what is behind it, when that is not the page's (a Panel, a tinted bar, a side menu). Without it the ring is the page's colour. */
  ring?: string;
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
// number grows outward (Badge.scss).
const OVERLAP = 8;
// On a picture (overlay, as Badge.scss): 24 tall, 8 at the sides, 8 in from the bottom-right corner, its ring the page's
// colour at this much, drawn outside the pill.
const OVER = { size: 24, sides: 8, inset: 8, ring: 0.8 };
const LABEL: TextStyle = { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] };
// How a pinned badge comes in (shared/motion.json, badge, as Badge.scss): fades in and grows from half its size.
const { in: IN, out: OUT, reducedMotion: CALM } = motion.badge;
/** How long a pinned badge stays, once its count is back to 0, to leave the way it came. */
const LEAVE_MS = Math.max(OUT.ms, CALM.outMs);

/**
 * Where a badge that is not on a picture stands in what holds it. React Native has no box in a line: a view either
 * takes its place from what holds it (and then, in a column, is stretched as wide as the column) or says its own. This
 * box takes its place from what holds it and keeps the badge at its own size inside: in a row it stands at the row's
 * middle (in a row that centres, and in one that says nothing), in a column at the start, or at the middle of a column
 * that centres. It has no margin and no padding, so what a badge is pinned to stays exactly where it would without one.
 */
const PLACE: ViewStyle = { alignItems: 'flex-start', justifyContent: 'center' };

/** A pinned badge's way in, from the moment it shows, and out, once it is `leaving`: 0 ↔ 1, and whether the phone asks for less motion. */
function useComingIn(leaving: boolean) {
  const shown = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    let run: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((calm) => {
      if (!live) return;
      setStill(calm);
      const [a, b, c, d] = leaving ? OUT.easing : IN.easing;
      const ms = leaving ? (calm ? CALM.outMs : OUT.ms) : calm ? CALM.inMs : IN.ms;
      run = Animated.timing(shown, { toValue: leaving ? 0 : 1, duration: ms, easing: calm ? Easing.linear : Easing.bezier(a, b, c, d), useNativeDriver: Platform.OS !== 'web' });
      run.start();
    });
    return () => { live = false; run?.stop(); };
  }, [shown, leaving]);
  // The way in and the way out share their ends (motion.json: from and to are the same opacity and scale).
  const scale = shown.interpolate({ inputRange: [0, 1], outputRange: [IN.from.scale, 1] });
  return { opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [IN.from.opacity, 1] }), transform: still ? [] : [{ scale }] };
}

/** A pinned pill: it comes in as it mounts, that is when its count first shows, and goes out while `leaving`. */
function ComingIn({ style, children, leaving = false, ...rest }: ViewProps & { leaving?: boolean }) {
  const look = useComingIn(leaving);
  return <Animated.View style={ [style, look] } { ...rest }>{ children }</Animated.View>;
}

/**
 * A number in a small pill: how many there are. Beside a label it is quiet ("In progress 4", inside a Button); pinned
 * to an icon it is filled, and says something is waiting ("Messages", with 2 on its corner). Inside a primary Button a
 * neutral badge turns over (the button's words colour as its fill), so it stays a pill on the accent.
 */
export default function Badge({ count, max = 99, tone, color, label, more = false, overlay = false, ring, children, style, ...restProps }: BadgeProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Inside a Button: its turn (on a primary or ink fill), and its words' type, which says it is in a Button's row.
  const { badge: turn, text: inButton } = useContext(InheritContext);
  const [width, setWidth] = useState(SIZE + RING * 2);
  const pinned = children !== undefined && children !== null;
  const showing = count > 0;
  // A pinned badge leaves the way it came (motion.json, badge.out): once its count is back to 0 it stays, with the
  // number it had, for as long as its way out takes, then goes. Up as soon as there is a count again.
  const [present, setPresent] = useState(showing);
  if (showing && !present) setPresent(true);
  const had = useRef(count);
  if (showing) had.current = count;
  useEffect(() => {
    if (showing || !present) return undefined;
    const timer = setTimeout(() => setPresent(false), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [showing, present]);
  if (pinned && !present) return <>{ children }</>;
  // Not pinned: "+0" and a pill on a picture with nothing to count say nothing, so neither is drawn.
  if (!pinned && !showing && (more || overlay)) return null;
  const over = overlay && !pinned;
  const leaving = pinned && !showing;
  const shown = leaving ? had.current : count;

  const look = tone ?? (pinned ? 'danger' : 'neutral');
  const [fill, ink] =
    color ? [color, '#fff']
    : look === 'accent' ? [colors['accent-fill'], colors['on-accent']]
      : look === 'danger' ? [colors.danger, colors.bg]
        : look === 'success' ? [colors.success, colors.bg]
          : look === 'info' ? [colors.info, colors.bg]
          : look === 'warning' ? [colors.warning, colors.bg]
            : pinned ? [colors['text-muted'], colors.bg]
              : over ? [colors.text, colors.bg]
        : turn === 'on-primary' ? [colors['on-accent'], colors['accent-fill']]
          : turn === 'on-ink' ? [colors.bg, colors.text]
            : [seeThrough(colors.text, 0.12), colors.text];
  // What a screen reader hears in place of the number: the label, or "2 more".
  const said = label || (more ? moreLabel(shown) : '');
  const a11y = said ? { accessible: true, accessibilityLabel: said } : null;

  const Pill = pinned ? ComingIn : View;
  const pill = (
    <Pill
      style={ [
        { minWidth: SIZE, height: SIZE, paddingHorizontal: 4, borderRadius: SIZE / 2, backgroundColor: fill, alignItems: 'center', justifyContent: 'center' },
        pinned ? { position: 'absolute', top: -(SIZE + RING * 2 - OVERLAP), right: -(width - OVERLAP), transformOrigin: '0% 100%', borderWidth: RING, borderColor: ring ?? colors.bg, minWidth: SIZE + RING * 2, height: SIZE + RING * 2, borderRadius: SIZE / 2 + RING, pointerEvents: 'none' } : over ? { position: 'absolute', right: OVER.inset, bottom: OVER.inset, minWidth: OVER.size, height: OVER.size, paddingHorizontal: OVER.sides, borderRadius: OVER.size / 2, boxShadow: `0px 0px 0px ${RING}px ${ring ?? seeThrough(colors.bg, OVER.ring)}`, pointerEvents: 'none' } : inButton ? { alignSelf: 'center' } : null,
        style,
      ] }
      onLayout={ pinned ? (e) => setWidth(e.nativeEvent.layout.width) : undefined }
      { ...(pinned ? { leaving } : null) }
      { ...a11y }
      { ...restProps }
    >
      <RNText style={ [LABEL, face('sans', '600', fonts), { color: ink }] } { ...(said ? { importantForAccessibility: 'no' as const } : null) }>
        { badgeText(shown, max, more) }
      </RNText>
    </Pill>
  );

  // On a picture it is placed by the view that holds it; in a Button, by the Button's row.
  if (over || (!pinned && inButton)) return pill;
  // An alignSelf of the app's own is about where the badge stands in what holds it, so it goes on the box that stands there.
  const own = StyleSheet.flatten(style)?.alignSelf;
  return (
    <View testID="nurvus-badge-place" style={ own ? [PLACE, { alignSelf: own }] : PLACE }>
      { pinned ? (
        <View testID="nurvus-badge-anchor" style={ { position: 'relative' } }>
          { children }
          { pill }
        </View>
      ) : pill }
    </View>
  );
}
