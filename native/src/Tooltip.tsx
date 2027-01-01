import React from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import motion from './shared/motion.json';
import { FLOATS, FLOAT_PADDING, floatBeside, floatFit } from './shared/floatFit';

// Tooltip's own numbers for the rules every floating part keeps (shared/floatFit.ts).
const TOOLTIP_GAP = FLOATS.tooltip.gap;
const TOOLTIP_PADDING = FLOAT_PADDING;
import OnTop from './onTop';
import TooltipBubble from './TooltipBubble';

export interface TooltipProps {
  /** What the tooltip says. */
  content: React.ReactNode;
  /** A keyboard shortcut to show after it, as key caps: ['⌘', 'B']. */
  shortcut?: string[];
  /** The tooltip's id: the control is described by it (aria-describedby). */
  id: string;
  /**
   * The side of the control it is on: below it (default), above it, or beside it at its left or its right (for a
   * column of icon buttons, where one above or below would cover the next row). Left and right are the window's own
   * sides, in right-to-left too. It takes the opposite side where this one has no room in the window.
   */
  placement?: 'bottom' | 'top' | 'left' | 'right';
  /**
   * Which edge it lines up with: centered (default), or the control's start or end edge. Beside the control (left or
   * right) those are its top and bottom edges. Near a side of the window it moves in by itself, whichever this is.
   */
  align?: 'center' | 'start' | 'end';
  /** How long the pointer must rest on the control before it shows, in ms. Keyboard focus, and a long press, show it at once. */
  delay?: number;
  /**
   * It never shows while this is true, and one that is showing goes at once; the control stays as it is, with nothing
   * of the tooltip's on it (no long press, no hint, no description). For a control whose menu or panel is open under
   * it, or an app that keeps tooltips to the web.
   */
  disabled?: boolean;
  /** The one control it describes. */
  children: React.ReactElement;
  /** React Native styles for the box round the control, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

const { show: SHOW, hide: HIDE } = motion.tooltip;
/** CSS's "ease", the curve motion.json names for a tooltip. */
const EASE = Easing.bezier(0.25, 0.1, 0.25, 1);
/** How long it stays after a long press is let go, in ms: long enough to read a short label, the finger out of its way. */
const LINGER = 1500;

type Box = { x: number; y: number; width: number; height: number };

// Tooltip.scss: the bubble 8 from the control, under it (or over), centred on it (or at its start or end edge); the
// theme's text colour as its fill and the page's as its words, so it stands out in every theme; 13/20 at 500, 4 by 8
// inside, corners 6, a soft shadow. It fades in and comes 4 out of its control (from nearer it, whichever side it is on) in 0.15s, and leaves the same way
// (shared/motion.json, tooltip); at once with Reduce Motion. Where it goes is shared/floatFit.ts, the rules every floating part of NURVUS keeps:
// along the screen's width it moves in to stay 8 inside (shift), and it takes the control's other side where the one
// asked for has no room (flip). Beside its control (left or right) the same rules are turned a quarter: it moves in
// along the screen's height, flips between left and right, and comes out of its control across.
/**
 * A short label for a control. On a phone it shows on a long press and stays a moment after the finger lifts (a
 * finger has no hover); a screen reader hears it as the control's hint. On the web (react-native-web) it is the
 * web's: shown while the pointer rests on the control or it has keyboard focus, Esc hides it without moving focus,
 * the pointer can move onto it, and the control is described by it. With `shortcut`, its keys as key caps after the
 * words. It stays inside the screen: it shifts along a side it would pass and flips to the control's other side
 * where the one asked for has no room. `disabled` keeps it away without taking it out of the tree.
 */
export default function Tooltip({ content, shortcut, id, placement = 'bottom', align = 'center', delay = 300, disabled = false, children, style }: TooltipProps) {
  const web = Platform.OS === 'web';
  const screen = useWindowDimensions();
  const [open, setOpen] = React.useState(false);
  // On the page while it shows and while it leaves; the web keeps it there always, for aria-describedby.
  const [mounted, setMounted] = React.useState(false);
  const [anchor, setAnchor] = React.useState<Box | null>(null);
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const root = React.useRef<View>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const shown = React.useRef(new Animated.Value(0)).current;

  const measure = () => root.current?.measureInWindow((x, y, width, height) => setAnchor((was) => (was && was.x === x && was.y === y && was.width === width && was.height === height ? was : { x, y, width, height })));
  const hide = () => { clearTimeout(timer.current); setOpen(false); };
  const show = (now: boolean) => {
    clearTimeout(timer.current);
    if (now) setOpen(true); else timer.current = setTimeout(() => setOpen(true), delay);
  };
  // Disabled: one that shows, or waits to, goes at once (no way out to run).
  React.useEffect(() => {
    if (!disabled) return;
    clearTimeout(timer.current);
    setOpen(false);
    setMounted(false);
  }, [disabled]);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  // Measured each time it opens (and when the window changes size while it is open); then it fades in, or out.
  React.useEffect(() => {
    if (open) { setMounted(true); measure(); }
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (!on) return;
      Animated.timing(shown, { toValue: open ? 1 : 0, duration: reduce ? 0 : (open ? SHOW : HIDE).ms, easing: EASE, useNativeDriver: !web }).start(({ finished }) => {
        if (finished && !open && on) setMounted(false);
      });
    });
    return () => { on = false; };
  }, [open, shown, web, screen.width, screen.height]);

  // The web: it follows its control while the page scrolls under it.
  React.useEffect(() => {
    const page = (globalThis as { document?: { addEventListener: (type: string, heard: () => void, capture: boolean) => void; removeEventListener: (type: string, heard: () => void, capture: boolean) => void } }).document;
    if (!open || !web || !page) return undefined;
    page.addEventListener('scroll', measure, true);
    return () => page.removeEventListener('scroll', measure, true);
  }, [open, web]);

  // Esc hides it (focus stays where it is). The web only: a phone has no Esc.
  React.useEffect(() => {
    const page = (globalThis as { document?: { addEventListener: (type: string, heard: (event: { key: string }) => void) => void; removeEventListener: (type: string, heard: (event: { key: string }) => void) => void } }).document;
    if (!open || !web || !page) return undefined;
    const esc = (event: { key: string }) => { if (event.key === 'Escape') hide(); };
    page.addEventListener('keydown', esc);
    return () => page.removeEventListener('keydown', esc);
  }, [open, web]);

  // Where it goes: unmoved by its `align`, then moved in from a side of the screen, and flipped where it has no room.
  const fits = !!anchor && !!size && size.width > 0;
  const fit = !fits ? null : floatFit(
    { left: anchor.x, top: anchor.y, right: anchor.x + anchor.width, bottom: anchor.y + anchor.height },
    size.width, size.height, screen.width, screen.height, { ...FLOATS.tooltip, side: placement, align },
  );
  const side = fit ? fit.side : placement;
  const beside = floatBeside(side);

  const child = children as React.ReactElement<Record<string, unknown>>;
  const own = child.props;
  // Disabled: the control as the app wrote it, the same element in the same place, so it keeps its state and focus.
  const control = disabled ? child : React.cloneElement(child, web ? { 'aria-describedby': id } : {
    // A phone: a long press shows it, and it stays a moment after the finger lifts. A screen reader hears it as the hint.
    onLongPress: (event: GestureResponderEvent) => { show(true); (own.onLongPress as ((e: GestureResponderEvent) => void) | undefined)?.(event); },
    onPressOut: (event: GestureResponderEvent) => { clearTimeout(timer.current); timer.current = setTimeout(hide, LINGER); (own.onPressOut as ((e: GestureResponderEvent) => void) | undefined)?.(event); },
    ...(typeof content === 'string' && own.accessibilityHint === undefined ? { accessibilityHint: content } : null),
  });
  // The web's pointer and keyboard (react-native-web passes these on): focus shows it only when a keyboard brought it.
  const pointer = web && !disabled ? {
    onMouseEnter: () => show(false),
    onMouseLeave: hide,
    onFocus: (event: { target: { matches?: (selector: string) => boolean } }) => {
      let keys = true;
      try { keys = event.target.matches?.(':focus-visible') ?? true; } catch { keys = true; }
      if (keys) show(true);
    },
    onBlur: hide,
  } as object : null;

  // Counted from the window's own corner: under the control, or over it, or at its left or right, with the gap between
  // them inside the bubble's box (a bridge), so a pointer can cross onto it. The box starts at the control's own edge
  // where the gap is its first part (under the control, at its right).
  const top = !fit ? 0 : side === 'bottom' ? fit.top - TOOLTIP_GAP : fit.top;
  const at = !fit ? 0 : side === 'right' ? fit.left - TOOLTIP_GAP : fit.left;
  const bridge = side === 'top' ? { paddingBottom: TOOLTIP_GAP } : side === 'left' ? { paddingRight: TOOLTIP_GAP } : side === 'right' ? { paddingLeft: TOOLTIP_GAP } : { paddingTop: TOOLTIP_GAP };
  // It comes 4 out of its control, from nearer it: down from over it, up from under it, across from beside it.
  const from = side === 'top' || side === 'left' ? -SHOW.from.translatePx : SHOW.from.translatePx;
  const slide = shown.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  return (
    <View ref={ root } testID="nurvus-tooltip" style={ [{ alignSelf: 'flex-start' }, web ? { display: 'inline-flex' } as unknown as ViewStyle : null, style] } { ...pointer }>
      { control }
      <OnTop visible={ mounted && !disabled } keep onDismiss={ hide }>
        <Animated.View
          onLayout={ (event: LayoutChangeEvent) => {
            // The bubble's own size: the bridge (the gap, inside this box) taken off the way it lies.
            const { layout } = event.nativeEvent;
            const width = layout.width - (beside ? TOOLTIP_GAP : 0);
            const height = layout.height - (beside ? 0 : TOOLTIP_GAP);
            setSize((was) => (was && was.width === width && was.height === height ? was : { width, height }));
          } }
          style={ [
            bridge,
            { position: 'absolute', left: at, top, maxWidth: screen.width - TOOLTIP_PADDING * 2 + (beside ? TOOLTIP_GAP : 0), opacity: fits ? shown : 0, transform: [beside ? { translateX: slide } : { translateY: slide }], pointerEvents: open ? 'auto' : 'none' },
          ] as never }
        >
          <TooltipBubble shortcut={ shortcut } testID="nurvus-tooltip-bubble" role="tooltip" nativeID={ id }>{ content }</TooltipBubble>
        </Animated.View>
      </OnTop>
    </View>
  );
}
