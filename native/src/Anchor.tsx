import React from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text as RNText, View, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Svg, { Circle, Path } from 'react-native-svg';
import { seeThrough } from './color';
import Icon from './Icon';
import { ANCHOR_BAR, ANCHOR_CAP, ANCHOR_DOT, ANCHOR_GAP, ANCHOR_INDENT, ANCHOR_ROW, anchorAlong, anchorCounts, anchorDash, anchorDot, anchorRail, anchorRowsDiffer, type AnchorItem } from './shared/anchorRail';
import metrics from './shared/metrics.json';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export type { AnchorItem };

export interface AnchorProps extends Omit<ViewProps, 'children' | 'style'> {
  /** The sections, in page order: each an "#id" href, a label and a level (1, 2…). */
  items: AnchorItem[];
  /** The list's name: read to screen readers always, and drawn above the list when `showTitle` is set. */
  title?: string;
  /** Draws the title above the list. Off unless set: beside a page the list says what it is, and the heading only adds a line. */
  showTitle?: boolean;
  /** The section in view, set by you (its href), as the screen scrolls. Left out, the row last pressed stays lit (the first until then). */
  current?: string;
  /** Called when a row is pressed, with its href: scroll the screen to that section here. */
  onNavigate?: (href: string, event: GestureResponderEvent) => void;
  /** Fills the rail with the accent from its start down to the section in view. */
  progress?: boolean;
  /** The marker beside the section in view: `bar` (a short bar beside its row) or `dot` (a dot on the rail). */
  marker?: 'bar' | 'dot';
  /** A row with rows under it says how many. */
  counts?: boolean;
  /** React Native styles for the list, after NURVUS's (an app's own width, say). */
  style?: StyleProp<ViewStyle>;
}

/** The bar's slide along the rail (Anchor.scss: 0.35s cubic-bezier(0.4, 0, 0.2, 1)). */
const SLIDE = { duration: 350, easing: Easing.bezier(0.4, 0, 0.2, 1) };
// The dot's glow when it comes to rest on a new row (Anchor.scss, nurvus-anchor-glow): in and out in half a second, a ring
// that swells from the dot (8 across) to 22, at most 35% of the accent, most of it by 40% of the way.
const GLOW = { ms: 500, from: ANCHOR_DOT, peak: 18, to: 22, opacity: 0.35, peakAt: 0.4 };
/** The rows' words: 13 on a 20 line (Anchor.scss). */
const WORDS = { fontSize: 13, lineHeight: 20 } as const;

// Anchor.scss: 13/20. The title (showTitle) in text-subtle at 500 with the align-left icon, 8 apart, 8 over the list. A
// row of one line is 28 (its 20 line, 4 above and below), rows 2 apart, each level 12 further in; a row reaches 8 past
// its words either side, corners 8: no fill at rest, the text at 8% under the pointer and 14% pressed, with a
// keyboard's focus the accent ring over the accent at 10%. Its words muted; the row being read in the text colour, at
// the same weight as the rest (heavier words are wider, and moved sideways as the marked row changed). A long title
// wraps to a second line and ends in "…". The rail (src/shared/anchorRail.ts, NURVUS's own) is drawn from the rows as
// they are measured: a line in border-strong with a dot at each end, and the short accent bar (14, 3 wide) beside the
// row being read, sliding along it in 0.35s (not with Reduce Motion).
/**
 * The sections of a long screen, the one being read marked. Its name ("On this page") is read to screen readers;
 * `showTitle` draws it above the list as well. A rail runs down beside the rows from a dot to a dot, bending in and
 * out with the nesting; the row being read brightens and a short accent bar slides along the rail to beside it. A
 * phone has no page to watch: the app says which section is in view (`current`, from its ScrollView's onScroll) and
 * scrolls to one when its row is pressed (`onNavigate`). Screen readers hear a list of links, the one being read
 * selected.
 */
export default function Anchor({ items, title = 'On this page', showTitle = false, current, onNavigate, progress = false, marker = 'bar', counts = false, style, ...restProps }: AnchorProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const web = Platform.OS === 'web';
  const finger = touch();
  const [pressed, setPressed] = React.useState(0);
  const controlled = current !== undefined;
  const at = controlled ? Math.max(0, items.findIndex((item) => item.href === current)) : Math.min(pressed, Math.max(0, items.length - 1));
  // The rows as drawn ([top, height] each): a title of two lines makes a row of 48, and the rail follows it.
  const [rows, setRows] = React.useState<[number, number][] | null>(null);
  const measured = React.useRef<Record<string, [number, number]>>({});
  const laidOut = (href: string) => (event: LayoutChangeEvent) => {
    const { y, height } = event.nativeEvent.layout;
    measured.current[href] = [y, height];
    const next = items.map((item) => measured.current[item.href]);
    if (next.every(Boolean)) setRows((was) => (anchorRowsDiffer(was, next as [number, number][]) ? next as [number, number][] : was));
  };
  const rail = anchorRail(items.map((item) => item.level || 1), rows && rows.length === items.length ? rows : null);
  // The phone has no page to watch, so the dot and the fill go to the section in view's row, not part of the way on.
  const dot = marker === 'dot';
  const dash = dot ? anchorDot(rail, anchorAlong(rail, at)) : anchorDash(rail, at);
  const under = counts ? anchorCounts(items.map((item) => item.level || 1)) : null;

  // The bar slides to its row; it is simply there the first time, and with Reduce Motion.
  // The value is followed into state and drawn from there: an Animated path would hand react-native-svg's web build a
  // prop of React Native's own (collapsable), which the browser warns of.
  const offset = React.useRef(new Animated.Value(dash.dashoffset)).current;
  const [slid, setSlid] = React.useState(dash.dashoffset);
  React.useEffect(() => {
    const id = offset.addListener(({ value }) => setSlid(value));
    return () => offset.removeListener(id);
  }, [offset]);
  // The glow, 0 to 1 through its half second (0: not drawn), followed into state as the slide is.
  const glow = React.useRef(new Animated.Value(0)).current;
  const [lit, setLit] = React.useState(0);
  React.useEffect(() => {
    const id = glow.addListener(({ value }) => setLit(value));
    return () => glow.removeListener(id);
  }, [glow]);
  const [still, setStill] = React.useState(false);
  const first = React.useRef(true);
  React.useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (live) setStill(reduce); }).catch(() => {});
    return () => { live = false; };
  }, []);
  React.useEffect(() => {
    if (first.current || still) { first.current = false; offset.setValue(dash.dashoffset); return undefined; }
    const run = Animated.timing(offset, { toValue: dash.dashoffset, ...SLIDE, useNativeDriver: false });
    let shine: Animated.CompositeAnimation | null = null;
    run.start(({ finished }) => {
      if (!finished || !dot) return;
      glow.setValue(0);
      shine = Animated.timing(glow, { toValue: 1, duration: GLOW.ms, easing: Easing.out(Easing.quad), useNativeDriver: false });
      shine.start(() => glow.setValue(0));
    });
    return () => { run.stop(); shine?.stop(); };
  }, [dash.dashoffset, still, offset]); // eslint-disable-line react-hooks/exhaustive-deps

  const reach = finger ? (metrics.fingerTarget - ANCHOR_ROW) / 2 : 0;
  return (
    <View testID="nurvus-anchor" role="navigation" aria-label={ title } style={ style } { ...restProps }>
      { showTitle ? (
        <View style={ { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 } }>
          <Icon name="align-left" size={ WORDS.fontSize * 1.125 } color={ colors['text-subtle'] } />
          <RNText style={ [face('sans', '500', fonts), WORDS, { color: colors['text-subtle'] }] }>{ title }</RNText>
        </View>
      ) : null }
      <View>
        { items.length > 0 ? (
          <View testID="nurvus-anchor-rail" aria-hidden importantForAccessibility="no-hide-descendants" style={ { position: 'absolute', top: 0, left: 0, pointerEvents: 'none' } }>
            <Svg width={ rail.width } height={ rail.height } viewBox={ `0 0 ${rail.width} ${rail.height}` } style={ { overflow: 'visible' } }>
              <Path d={ rail.d } fill="none" stroke={ colors['border-strong'] } strokeWidth={ 1 } strokeLinecap="round" />
              { /* Anchor.scss .anchor-fill: from the rail's start to the marker's middle, 2 wide at 55%. */ }
              { progress ? <Path testID="nurvus-anchor-fill" d={ rail.d } fill="none" stroke={ colors.accent } strokeOpacity={ 0.55 } strokeWidth={ 2 } strokeLinecap="round" strokeDasharray={ [Math.max(0, -slid + (dot ? 0 : ANCHOR_BAR / 2)), rail.length + 1] } /> : null }
              { dot && lit > 0 ? <Path testID="nurvus-anchor-glow" d={ rail.d } fill="none" stroke={ colors.accent } strokeOpacity={ lit < GLOW.peakAt ? GLOW.opacity * (lit / GLOW.peakAt) : GLOW.opacity * (1 - (lit - GLOW.peakAt) / (1 - GLOW.peakAt)) } strokeWidth={ lit < GLOW.peakAt ? GLOW.from + (GLOW.peak - GLOW.from) * (lit / GLOW.peakAt) : GLOW.peak + (GLOW.to - GLOW.peak) * ((lit - GLOW.peakAt) / (1 - GLOW.peakAt)) } strokeLinecap="round" strokeDasharray={ [0, rail.length + 1] } strokeDashoffset={ slid } /> : null }
              <Path d={ rail.d } fill="none" stroke={ colors.accent } strokeWidth={ dot ? ANCHOR_DOT : 3 } strokeLinecap="round" strokeDasharray={ [dot ? 0 : ANCHOR_BAR, rail.length + 1] } strokeDashoffset={ slid } />
              <Circle cx={ rail.caps[0][0] } cy={ rail.caps[0][1] } r={ ANCHOR_CAP } fill={ colors['border-strong'] } />
              <Circle cx={ rail.caps[1][0] } cy={ rail.caps[1][1] } r={ ANCHOR_CAP } fill={ colors['border-strong'] } />
            </Svg>
          </View>
        ) : null }
        <View role="list">
          { items.map((item, i) => {
            const reading = i === at;
            return (
              <View
                key={ item.href }
                role="listitem"
                onLayout={ laidOut(item.href) }
                style={ { paddingLeft: ((item.level || 1) - 1) * ANCHOR_INDENT + 16, marginTop: i ? ANCHOR_GAP : 0 } }
              >
                <Pressable
                  testID="nurvus-anchor-row"
                  accessibilityRole="link"
                  aria-label={ item.label }
                  accessibilityState={ { selected: reading } }
                  { ...(web && reading ? { 'aria-current': 'location' } as object : null) }
                  hitSlop={ reach ? { top: reach, bottom: reach } : undefined }
                  onPress={ (event) => { if (!controlled) setPressed(i); onNavigate?.(item.href, event); } }
                  style={ (state) => {
                    const { pressed: down, hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                    return [
                      { minHeight: ANCHOR_ROW, marginLeft: -8, paddingVertical: 4, paddingHorizontal: 8, borderRadius: corner(8, look), backgroundColor: byKeys(focused) ? seeThrough(colors.accent, 0.1) : down ? seeThrough(colors.text, 0.14) : hovered ? seeThrough(colors.text, 0.08) : 'transparent' },
                      web ? { cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null,
                      byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 } as ViewStyle : null,
                    ] as StyleProp<ViewStyle>;
                  } }
                >
                  { (state) => {
                    const { pressed: down, hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                    const lit = reading || down || !!hovered || !!focused;
                    // Anchor.scss .anchor-count: 11px at 600 in the muted colour on the text colour at 10%, 8 after the words.
                    const count = under && under[i] ? <RNText testID="nurvus-anchor-count" style={ [face('sans', '600', fonts), { fontSize: 11, color: colors['text-muted'] }] }>{ '  ' }<RNText style={ { backgroundColor: seeThrough(colors.text, 0.1) } }>{ ` ${under[i]} ` }</RNText></RNText> : null;
                    return (
                      <View>
                        { /* Under the words, the same, unseen: the row is as tall as they are. The row being read keeps its weight (400): only its colour and the rail's bar change, so no word moves. */ }
                        <RNText numberOfLines={ 2 } style={ [face('sans', '400', fonts), WORDS, { position: 'absolute', top: 0, left: 0, right: 0, color: lit ? colors.text : colors['text-muted'] }] }>{ item.label }{ count }</RNText>
                        <RNText aria-hidden importantForAccessibility="no" selectable={ false } numberOfLines={ 2 } style={ [face('sans', '400', fonts), WORDS, (web ? { visibility: 'hidden' } : { opacity: 0 }) as TextStyle] }>{ item.label }{ count }</RNText>
                      </View>
                    );
                  } }
                </Pressable>
              </View>
            );
          }) }
        </View>
      </View>
    </View>
  );
}
