import React from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Platform, Text as RNText, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Svg, { Path } from 'react-native-svg';
import { GHOST_MIX, GHOST_TONE_INK, INK_MIX, OUTLINE_MIX, PRESS_MIX, mix, opposite, seeThrough } from './color';
import Icon from './Icon';
import { iconAlone } from './shared/iconAlone';
import { flushPull, iconLook } from './shared/iconLook';
import type { IconName } from './shared/icons';
import metrics from './shared/metrics.json';
import motion from './shared/motion.json';
import { FlushMax, TitleBarInk } from './Bevel';
import { ButtonJoinContext } from './ButtonGroup';
import Wings from './Wings';
import { InheritContext, corner, face, useNurvusFonts, useNurvusTheme, type NurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonTone = 'default' | 'accent' | 'muted' | 'danger' | 'ink';
export type ButtonShape = 'default' | 'round';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent; `tone="ink"` fills it with the text color), secondary (quiet), outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`; as quiet as secondary, for equal choices side by side or a tinted page), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). */
  type?: ButtonType;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add` (+ Add Photo, + Create Run). An icon with no label is a square button, named by its accessibilityLabel. */
  icon?: IconName;
  /** With ghost: the words' color (`accent`, `muted`, `danger`). With primary: `ink`, the fill in the text color and the words in the page's. As @nurvus/ui's Button. */
  tone?: ButtonTone;
  /** `round`: corners of half its height: a circle for an icon alone, a pill with words, its sides half its height too. For buttons that float over a photo or a map. */
  shape?: ButtonShape;
  /**
   * With ghost and words: its words line up with the text above and below it; the padding hangs outside the line.
   * `start` or `end`: that side only. With ghost and an icon alone: its drawing lines up with the edge beside it (a
   * window's Close with the right end of its rows): pulled out by the room between its drawing and its own edge
   * (14.17 for a medium Close: metrics.json `iconInk`); its square and its reach stay. Ignored on other types.
   */
  flush?: boolean | 'start' | 'end';
  /** An icon alone drawn at another size than its own 20 (16 on mini), in px. It keeps the set's own line and its square stays its size's. Ignored with a label. */
  iconSize?: number;
  /** An icon alone: whether its icon grows a little (1.15, in 0.2s) while it is pressed (and under a pointer or the keyboard on the web). On by default for a ghost, off for the other types. As @nurvus/ui's Button. */
  iconGrow?: boolean;
  /**
   * The button opens and shuts something under it: the wings (the chevron of everything that opens) after its words,
   * as a Dropdown's button on the web: ⌄ while `false` and ⌃ while `true`, turning between them. With no words and no
   * icon it is a square button, named by its accessibilityLabel, as an icon alone is. Say the state too (`aria-expanded`).
   */
  wings?: boolean;
  /** Content to render inside the button: its words, a Badge. */
  children?: React.ReactNode;
  /** Working: for an action that waits on a server. The button keeps its exact size, its words fade out and a spinner in their color turns in their place; presses are ignored and screen readers hear that it is busy. It keeps the keyboard's focus (it is not disabled), so the focus does not fall away mid-save. */
  loading?: boolean;
  /** A second action for the same button, when it is held: held `holdTime` (1 s), onHold runs, and letting go does not also press. A ring in the accent starts to draw round it after 0.3 s and fills as the hold goes on. A shortcut, never the only way. As @nurvus/ui's Button. */
  onHold?: () => void;
  /** With onHold: how long to hold, in ms; 1000 (metrics.json hold.time) unless set. */
  holdTime?: number;
  /** React Native styles for the button, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

type State = 'rest' | 'hover' | 'pressed';

const RingPath = Animated.createAnimatedComponent(Path);

/**
 * The hold ring (Button.scss's `[data-holding]::before`): 2px in the accent, 1px out from the button, its corners the
 * button's + 3, drawn from the top middle round to the right as `progress` goes 0 to 1.
 */
function HoldRing({ width, height, radius, color, progress }: { width: number; height: number; radius: number; color: string; progress: Animated.Value }) {
  const w = width + 6;
  const h = height + 6;
  // The stroke's middle, 1px in from the ring's outer edge.
  const r = Math.max(0, Math.min(radius + 2, (h - 2) / 2));
  const [x0, y0, x1, y1] = [1, 1, w - 1, h - 1];
  const d = `M ${w / 2} ${y0} H ${x1 - r} A ${r} ${r} 0 0 1 ${x1} ${y0 + r} V ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} H ${x0 + r} A ${r} ${r} 0 0 1 ${x0} ${y1 - r} V ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`;
  const length = 2 * (w - 2 + h - 2) - (8 - 2 * Math.PI) * r;
  return (
    <View pointerEvents="none" style={ { position: 'absolute', left: -3, top: -3, width: w, height: h } }>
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
function useHoldRing(on: boolean, holdTime: number) {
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
type Look = { fill: string; ink: string };

/** Button.scss's colours, as values: the fill and the words' colour at rest, under the pointer, and pressed. */
function look(c: NurvusTheme['colors'], type: ButtonType, tone: ButtonTone, iconOnly: boolean, state: State, disabled: boolean): Look {
  const s = disabled ? 'rest' : state;
  if (type === 'primary' && tone === 'ink') {
    return { fill: s === 'rest' ? c.text : mix(c.text, c.bg, INK_MIX[s === 'hover' ? 'hover' : 'pressed']), ink: c.bg };
  }
  if (type === 'primary' || type === 'danger') {
    const [fill, on] = type === 'primary' ? [c['accent-fill'], c['on-accent']] : [c['danger-fill'], c['on-danger']];
    return { fill: s === 'rest' ? fill : mix(fill, opposite(on), PRESS_MIX[s === 'hover' ? 'hover' : 'pressed']), ink: on };
  }
  if (type === 'secondary') {
    // Button.scss: the text at 8%, 14% under the pointer, 20% pressed.
    return { fill: seeThrough(c.text, { rest: 0.08, hover: 0.14, pressed: 0.2 }[s]), ink: c.text };
  }
  if (type === 'outline') {
    // Button.scss: raised (white in a light theme: the lighter of the page and the card), the text washed into it at
    // 6% under the pointer, 12% pressed. Its hairline is drawn by Button (Hairline), over the fill.
    return { fill: mix(c.text, c.raised, OUTLINE_MIX[s]), ink: c.text };
  }
  // ghost
  const ink = tone === 'accent' ? c.accent : tone === 'danger' ? c.danger : tone === 'muted' ? (iconOnly ? c['text-subtle'] : c['text-muted']) : c.text;
  if (s === 'rest') return { fill: 'transparent', ink };
  const step = s === 'hover' ? 'hover' : 'pressed';
  if (tone === 'accent' || tone === 'danger') {
    const hue = tone === 'accent' ? c.accent : c.danger;
    return { fill: seeThrough(hue, GHOST_MIX[step]), ink: mix(hue, c.text, GHOST_TONE_INK[step]) };
  }
  return { fill: seeThrough(c.text, GHOST_MIX[step]), ink };
}

/**
 * The outline's hairline (Button.scss's `box-shadow: inset 0 0 0 1px var(--nv-border)`): 1px in `border`, inside the
 * button's edge, over its fill and under its words. A view of its own, not the button's border, so the button keeps
 * the web's size and its words their place (a border would make it 2px wider). Not an inset boxShadow either: React
 * Native draws one only on its new architecture.
 */
function Hairline({ color, radius, corners, open }: { color: string; radius: number; corners?: ViewStyle | null; open?: boolean }) {
  // The second of two outlines in a ButtonGroup (`open`): three sides only, its start side being the first one's line.
  // On the web the same three inset shadows as ButtonGroup.scss; on a phone the border without its start side.
  const edge: ViewStyle = !open
    ? { borderWidth: 1, borderColor: color }
    : Platform.OS === 'web'
      ? { boxShadow: `inset -1px 0 0 ${color}, inset 0 1px 0 ${color}, inset 0 -1px 0 ${color}` }
      : { borderWidth: 1, borderLeftWidth: 0, borderColor: color };
  return <View pointerEvents="none" style={ [{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: radius }, edge, corners] } />;
}

const GROW = motion.close.grow;
// An icon alone on a ghost (a tool in a row): its icon's smaller step (motion.json, iconButton).
const ICON_GROW = motion.iconButton.grow;

/**
 * A close button's X (an icon alone, the close icon) grows to 1.25 of its size under the pointer, with the keyboard on
 * it, and while it is pressed (a touch screen has no pointer), then goes back the same way: motion.json `close`, the
 * web's closeGrow.scss. Only the icon moves, so the button's box and its reach keep their size. Nothing moves when the
 * phone asks for less motion.
 */
function CloseGrow({ on, children, grow = GROW }: { on: boolean; children: React.ReactNode; grow?: { ms: number; easing: number[]; scale: number } }) {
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

/**
 * A button: NURVUS's sizes (metrics.json), looks and tones, drawn with Pressable. Any other prop (onPress, disabled,
 * accessibilityLabel) goes on the Pressable. Its content is a row, 8 apart: a leading icon, the label, and a Badge if
 * it counts something ("In progress 4"). A medium or small button is still 44 tall to the finger (hitSlop), and 44 wide when it is a square (an icon or the wings alone), as the web's.
 */
export default function Button({
  children,
  size = 'medium',
  type = 'primary',
  icon,
  loading = false,
  tone = 'default',
  shape = 'default',
  iconSize,
  iconGrow,
  flush = false,
  wings,
  onHold,
  holdTime,
  disabled,
  style,
  ...restProps
}: ButtonProps) {
  const { colors, look: themeLook, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const m = metrics.sizes[size];
  // A bevelled theme (look.bevel), as Button.scss: primary, secondary and outline take its face and words, raised, and
  // sink when pressed (a primary in the default button's ring); danger keeps its red, raised; ghost stays flat.
  const bevel = type === 'ghost' ? undefined : themeLook.bevel;
  const faced = !!bevel && type !== 'danger';
  // A ghost in a title bar (a Modal's Close) draws in the bar's words, as Modal.scss's.
  const barInk = React.useContext(TitleBarInk);
  const flushMax = React.useContext(FlushMax);
  const radius = shape === 'round' ? m.height / 2 : corner(m.radius, themeLook);
  // In a ButtonGroup (ButtonGroup.scss): square where it meets the button beside it; of two outlines, the second leaves
  // its start side's hairline out, so they share one line.
  const join = React.useContext(ButtonJoinContext);
  const joined: ViewStyle | null = join && (join.start || join.end) ? {
    ...(join.start ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : null),
    ...(join.end ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : null),
  } : null;
  // The wings alone make a square, as an icon alone does.
  const winged = wings !== undefined;
  const wingsOnly = winged && !icon && iconAlone(children);
  const iconOnly = (!!icon && !winged && iconAlone(children)) || wingsOnly;
  const label: TextStyle = { fontSize: m.fontSize, lineHeight: m.lineHeight, ...face('ui', String(m.fontWeight) as TextStyle['fontWeight'], fonts) };
  const leading = icon ? iconLook(size, iconOnly, iconSize) : null;
  const reach = Math.max(0, (metrics.fingerTarget - m.height) / 2);
  // A round button's sides are half its height (metrics.json paddingXRound), as Button.scss's.
  const sides = shape === 'round' ? m.paddingXRound : m.paddingX;
  // Flush (Button.scss): a ghost hangs out by its padding with words, by the room round its drawing for an icon alone
  // (iconLook.ts, flushPull), on both sides or the one named.
  const pull = flush && type === 'ghost' ? (wingsOnly ? (m.height - 6) / 2 : iconOnly ? flushPull(size, icon, iconSize) : sides) : 0;
  // Where the part it sits in has less room than its hang (FlushMax: a window less in than the hang), it hangs that far and
  // an icon alone is drawn the rest of the way off its square's middle (Button.scss, --nurvus-button-flush-max).
  const hangBy = flushMax === undefined ? pull : Math.min(pull, Math.max(0, flushMax));
  const flushRest = iconOnly && !wingsOnly && (flush === 'start' || flush === 'end') ? pull - hangBy : 0;
  const hang: ViewStyle | null = pull ? (flush === 'start' ? { marginStart: -hangBy } : flush === 'end' ? { marginEnd: -hangBy } : { marginHorizontal: -hangBy }) : null;
  const holds = !!onHold && !disabled && !loading;
  const holdFor = holdTime ?? metrics.hold.time;
  const ring = useHoldRing(holds, holdFor);
  const [box, setBox] = React.useState<{ width: number; height: number } | null>(null);
  const holdProps: Partial<PressableProps> = holds ? {
    delayLongPress: holdFor,
    onLongPress: (event) => { ring.stop(); onHold?.(); restProps.onLongPress?.(event); },
    onPressIn: (event) => { ring.start(); restProps.onPressIn?.(event); },
    onPressOut: (event) => { ring.stop(); restProps.onPressOut?.(event); },
    onLayout: (event) => { const { width, height } = event.nativeEvent.layout; setBox({ width, height }); restProps.onLayout?.(event); },
  } : {};

  // The web's word for "cannot be pressed" while it works. react-native-web's Pressable writes aria-disabled from its
  // own `disabled` and drops one passed to it, so it is set on the button itself.
  const node = React.useRef<View>(null);
  React.useEffect(() => {
    const el = node.current as unknown as { setAttribute?: (name: string, value: string) => void; removeAttribute?: (name: string) => void } | null;
    if (Platform.OS !== 'web' || !el?.setAttribute || !el.removeAttribute) return;
    if (loading) el.setAttribute('aria-disabled', 'true');
    else if (!disabled) el.removeAttribute('aria-disabled');
  }, [loading, disabled]);

  return (
    <Pressable
      ref={ node }
      // Working is not disabled: a disabled Pressable leaves the keyboard's Tab order in a browser (react-native-web
      // gives it tabIndex -1), and the focus must not fall away mid-save. As the web Button: it keeps the focus and
      // its ring, says it is busy and cannot be pressed, and a press, Enter, Space or a hold does nothing.
      disabled={ disabled }
      accessibilityRole="button"
      accessibilityState={ { disabled: !!disabled || loading, busy: loading } }
      // The web's name for busy (react-native-web writes aria-* only); aria-disabled is set above.
      aria-busy={ loading ? true : undefined }
      // 44 to the finger (metrics.json fingerTarget): above and below; a square button (an icon or the wings alone)
      // is as short sideways as it is tall, so it reaches on every side.
      hitSlop={ size === 'medium' || size === 'small' ? (iconOnly ? { top: reach, bottom: reach, left: reach, right: reach } : { top: reach, bottom: reach }) : undefined }
      { ...restProps }
      { ...holdProps }
      { ...(loading ? { onPress: undefined, onLongPress: undefined } : null) }
      style={ (state) => {
        // While it works it keeps its resting look: no wash under the pointer or a press, which would promise an answer.
        const { pressed: down, hovered: over, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        const pressed = down && !loading;
        const hovered = !!over && !loading;
        const { fill } = look(colors, type, tone, iconOnly, pressed ? 'pressed' : hovered ? 'hover' : 'rest', !!disabled);
        return [
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: metrics.gap,
            height: m.height,
            borderRadius: radius,
            paddingHorizontal: iconOnly ? 0 : sides,
            ...(iconOnly ? { width: m.height } : null),
            ...hang,
            backgroundColor: faced ? (hovered && !pressed ? bevel.faceHover ?? bevel.face : bevel.face) : fill,
            ...(bevel && bevelShadows ? { boxShadow: pressed ? bevelShadows.pressed : type === 'primary' ? bevelShadows.default : bevelShadows.raised } : null),
            opacity: disabled ? 0.5 : 1,
          },
          joined,
          // A keyboard's focus on the web (react-native-web): the accent ring, 2 out, as :focus-visible.
          // A flush icon alone draws it inside its square: 2 out, it would leave the window it lines up with.
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: pull && iconOnly ? -2 : 2 } as ViewStyle : null,
          style,
        ];
      } }
    >
      { (state) => {
        const { pressed: down, hovered: over, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        const pressed = down && !loading;
        const hovered = !!over && !loading;
        const { ink } = look(colors, type, tone, iconOnly, pressed ? 'pressed' : hovered ? 'hover' : 'rest', !!disabled);
        const shown = faced ? bevel.ink : type === 'ghost' && barInk ? barInk : ink;
        const words = loading ? 'transparent' : shown;
        return (
          <InheritContext.Provider value={ { color: words, text: label, badge: type === 'primary' ? (tone === 'ink' ? 'on-ink' : 'on-primary') : undefined } }>
            { type === 'outline' && !bevel ? <Hairline color={ colors['border-strong'] } radius={ radius } corners={ joined } open={ !!join?.afterOutline } /> : null }
            { icon && leading ? (() => {
              // A close X grows by its own step; another icon alone by the icon button's, on a ghost unless told not to (iconGrow).
              const drawn = iconOnly && (icon === 'close' || (iconGrow ?? type === 'ghost')) ? (
                <CloseGrow grow={ icon === 'close' ? GROW : ICON_GROW } on={ !disabled && !loading && (pressed || !!hovered || !!focused) }>
                  <Icon name={ icon } size={ leading.size } strokeWidth={ leading.strokeWidth } color={ words } />
                </CloseGrow>
              ) : <Icon name={ icon } size={ leading.size } strokeWidth={ leading.strokeWidth } color={ words } />;
              return flushRest ? <View style={ { transform: [{ translateX: flush === 'end' ? flushRest : -flushRest }] } }>{ drawn }</View> : drawn;
            })() : null }
            { React.Children.map(children, (child) => {
              if (typeof child === 'number') return <RNText numberOfLines={ metrics.labelLines } style={ [label, { color: words }] }>{ child }</RNText>;
              if (typeof child !== 'string') return child;
              // The web's spaces: runs become one, and none at either end ("In progress " before a Badge), as a
              // browser lays out words beside other parts in a row.
              // One line (metrics.json labelLines), as the web's white-space: nowrap: squeezed, React Native ends the words
              // in an ellipsis rather than break them onto a second line.
              const text = child.replace(/\s+/g, ' ').trim();
              return text ? <RNText numberOfLines={ metrics.labelLines } style={ [label, { color: words }] }>{ text }</RNText> : null;
            }) }
            { winged ? (
              // Dropdown.scss's chevron: the wings' own 6 × 6 box, 2 more than the row's 8 after the words; alone, in the square's middle.
              <View testID="nurvus-button-wings" aria-hidden importantForAccessibility="no" style={ wingsOnly ? null : { marginLeft: 2 } }>
                <Wings open={ !!wings } color={ words } />
              </View>
            ) : null }
            { loading ? (
              <View style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' } }>
                <ActivityIndicator size="small" color={ shown } />
              </View>
            ) : null }
            { ring.shown && box ? (
              <HoldRing width={ box.width } height={ box.height } radius={ radius } color={ colors.accent } progress={ ring.progress } />
            ) : null }
          </InheritContext.Provider>
        );
      } }
    </Pressable>
  );
}
