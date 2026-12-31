import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, I18nManager, Keyboard, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, ScrollView, Text as RNText, View, useWindowDimensions, type PanResponderGestureState, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Button from './Button';
import CutLine from './CutLine';
import Footer from './footer';
import motion from './shared/motion.json';
import shadows from './shared/shadows.json';
import sheetMetrics from './shared/sheetMetrics.json';
import { FlushMax } from './Bevel';
import { corner, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { useWindowSwap, type SwapFrom, type SwapMotion } from './windowSwap';

export type SheetVariant = 'modal' | 'action';
export type SheetSide = 'bottom' | 'right';

export interface SheetProps extends Omit<ViewProps, 'children' | 'style'> {
  /** Shows it (it rises from the foot of the screen), or hides it (it drops away). */
  visible?: boolean;
  /**
   * Called on Esc, on a click on the page behind it, and when a bottom sheet is swiped down. Set visible to false in it;
   * leave it open (to ask "Discard your changes?" first, say) and a swiped sheet settles back.
   */
  onClose?: () => void;
  /**
   * Called once it has finished closing and is gone: the moment to drop what it held, or to open what comes next (two
   * sheets at once fight for the screen). After its motion; at once when the phone asks for less motion.
   */
  onClosed?: () => void;
  /** A heading at its top, with a Close beside it; the sheet is named by it. */
  title?: React.ReactNode;
  /**
   * Its name for screen readers when it has no title ("Share this run"): a sheet must have one or the other. With no
   * title a sheet from the foot draws no heading row and no Close, so give it a way out of its own (a Cancel row).
   */
  label?: string;
  /** modal: a task in a sheet, up to 92% of the screen. action: a short list of actions. Both keep 16 under their content, as at their sides, inside what scrolls. */
  variant?: SheetVariant;
  /**
   * Where it comes in from. bottom: it rises from the foot. right: it slides in from the window's right edge, its
   * whole height and at most 25rem wide, with a Close beside its title: for a list to look at beside the page
   * (a desk's notifications).
   */
  side?: SheetSide;
  /** What it holds. A tall one scrolls inside the sheet. */
  children?: React.ReactNode;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), sharing the width, each at least its own width, under a hairline. When they don't fit side by
   * side they stack, full width, the action on top (first for a screen reader too). Always in reach, the keyboard up too. Patterns › Actions.
   */
  footer?: React.ReactNode;
  /**
   * With a footer, one line above its buttons, under the footer's hairline and 8 from the buttons: what the press will
   * do when the button's words cannot say it all ("2 to link, 1 to remove"). Small and muted, at the end. Give the
   * action an accessibilityHint with the same words, so a screen reader hears them with the button. As @nurvus/ui's.
   */
  footerNote?: React.ReactNode;
  /**
   * Says which thing it is showing (a note's id). Change it while the sheet is open, with the new title, content and
   * footer, and the sheet swaps one for the other: what it held slides out one way as the new slides in from the other,
   * the sheet goes from the old height to the new, and the dimmed page behind does not change. One window, a new thing
   * in it, as a Modal's. Its title is said to a screen reader. Left out, a change of content is drawn at once.
   */
  contentKey?: string | number;
  /** How a change of contentKey is drawn: slide (the default), or none, the new content at once. Less motion asked for: at once either way. */
  swap?: SwapMotion;
  /** With contentKey, the side the new content comes in from: end (the default: forward, to the next thing) or start (back to the one before). */
  swapFrom?: SwapFrom;
  /** Its id; the title gets "<id>-title". */
  id?: string;
  /** React Native styles for the sheet, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Sheet.scss: over everything, the page behind dimmed (black at 30%) and closing it on a press. At the foot: as wide as
// the screen up to 640, up to 92% of its height; 8 above the handle, 16 at the sides and 16 under the content, inside what scrolls
// with it, plus the phone's inset under its home bar (48 outside what scrolls cuts rows off); a 1px edge but at the foot, 12 corners at the top, the
// page colour, NURVUS's xl shadow; the handle 48 x 4, round, border-strong, 16 above the title; the title (Title level 3: 18 on a 24 line, semibold;
// the head as tall as that line, the Close's 40 square reaching 8 over and under it), 16 above what it holds (headBelow, as a Modal's), which scrolls when tall. side="right": the screen's whole height, up to 400 wide, 16 in
// (plus the insets), the edge but at the right, 12 corners at the left, Close beside the title, 16 under. It rises (or
// slides in) and the dim fades over 0.3s on the web's curve (motion.json, sheet.move); none when the phone asks for less
// motion. Swiped down (motion.json, sheet.drag; behaviour.ts sheetDrag on the web): from the handle and title, or from what
// it holds at its top, after 8 down; let go past a quarter of its height or 96 (the lesser), or flicked down faster than
// 0.5 a millisecond, it slides away and calls onClose; else it settles back. Pulled up, a fifth, at most 8.
const SPEED = motion.sheet.move.ms;
const EASE = Easing.bezier(...(motion.sheet.move.easing as [number, number, number, number]));
const DRAG = motion.sheet.drag;
/** How far it moves for a pull (down is more): all of it down; up, a fifth, at most 8 (it never grows). As the web's. */
const follow = (pull: number) => (pull >= 0 ? pull : Math.max(-DRAG.resistPx, pull * DRAG.resist));
/** Let go `at` down at `speed` (px/ms, down is more) in a sheet `tall` high: close, or settle back. As the web's. */
const letGo = (at: number, speed: number, tall: number) => speed > DRAG.flickSpeed || (at > Math.min(tall * DRAG.closeFraction, DRAG.closePx) && speed > -DRAG.flickSpeed);
/** A move that starts a swipe: 8 down, more down than sideways; by its handle or title, up too (it gives a little). */
/*
 * A part of a sheet that is dragged by itself (a canvas drawn on, a row moved by its grip): spread this on its View and
 * a finger that starts on it never swipes the sheet away. The web's is the attribute data-own-drag.
 * <View { ...sheetOwnDrag }>…</View>
 */
let ownDrag = false;
export const sheetOwnDrag = {
  onTouchStart: () => { ownDrag = true; },
  onTouchEnd: () => { ownDrag = false; },
  onTouchCancel: () => { ownDrag = false; },
};

// The phone's keyboard (a sheet that asks for typing: a note, a reason). Three things, all inside the Modal, which is a
// window of its own that a screen's own avoiding view cannot reach:
// - the sheet stands on the keyboard, its footer's buttons with it (KeyboardAvoidingView, by padding on iPhone and
//   Android alike: an edge-to-edge Android window no longer resizes for the keyboard), and is at most 92% of the room
//   left above it, so its head never leaves the screen;
// - a press on a button in what scrolls presses it at once, the keyboard up (keyboardShouldPersistTaps="handled"): the
//   first press would only put the keyboard away;
// - while the keyboard is up, a press on the page behind puts it away and does not close the sheet: closing it there
//   would lose what was typed to a tap meant to see the page.
// A browser moves its own window for its keyboard and tells no height: none of this does anything on the web.
/** How tall the keyboard stands, 0 when it is away. */
function useKeyboardHeight(): number {
  const [tall, setTall] = useState(0);
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    // iPhone says before it moves (the sheet rises with it); Android only once it has.
    const up = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e) => setTall(e.endCoordinates?.height ?? 0));
    const down = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setTall(0));
    return () => { up.remove(); down.remove(); };
  }, []);
  return tall;
}

const swipes = (g: PanResponderGestureState, fromBody: boolean) => Math.abs(g.dy) > DRAG.startPx && Math.abs(g.dy) > Math.abs(g.dx) && (g.dy > 0 || !fromBody);
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * A panel that rises from the foot of the screen over the page, for a short
 * task that belongs to the page under it: request changes, pick an action,
 * write a note. A modal: screen readers stay inside it, and a press on the
 * page behind, the back button (Android), Esc (the web) or the escape gesture
 * (iOS) closes it. On a wide screen it stays at the foot, up to 640 wide.
 * With the phone's keyboard up it stands on the keyboard, its footer in reach,
 * and a press on the page behind puts the keyboard away first.
 * side="right": down the window's right edge instead, its whole height, with a
 * Close. Reads the phone's insets from react-native-safe-area-context's
 * SafeAreaProvider (an Expo app has one); without it, none.
 */
// Sheet's sizes and its Close, copied from NURVUS's own file by machine (shared/sheetMetrics.json).
// A name alone is a phone's number; from wideFrom up (640, where a phone ends: shared/phone.ts) its Wide twin holds: a
// phone's sheet keeps 8 where a wider window's keeps 16.
const PHONE_SHEET = sheetMetrics;
const WIDE_SHEET = { ...sheetMetrics, paddingX: sheetMetrics.paddingXWide, handleBelow: sheetMetrics.handleBelowWide, bodyBelow: sheetMetrics.bodyBelowWide, bodyBelowFooter: sheetMetrics.bodyBelowFooterWide, footerAbove: sheetMetrics.footerAboveWide, footerBelow: sheetMetrics.footerBelowWide, sidePadding: sheetMetrics.sidePaddingWide };
const CLOSE = sheetMetrics.close as { type: 'ghost'; tone: 'muted'; size: 'medium'; icon: 'close'; flush: 'end'; label: string };

export default function Sheet({ visible = false, onClose,
  onClosed, title, label, variant = 'modal', side = 'bottom', children, footer, footerNote, contentKey, swap = 'slide', swapFrom = 'end', id, style, ...restProps }: SheetProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width, height } = useWindowDimensions();
  const M = width >= sheetMetrics.wideFrom ? WIDE_SHEET : PHONE_SHEET;
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  // The keyboard's height while it is up: the sheet stands on it, in the room left above it.
  const keys = useKeyboardHeight();
  const room = height - keys;
  // The room under it for the phone's home bar: none while it stands on the keyboard, which covers the bar.
  const under = keys > 0 ? 0 : insets.bottom;
  const [mounted, setMounted] = useState(visible);
  // Whether what it holds has scrolled: then a hairline shows where it is cut (as the web Sheet's).
  const [scrolled, setScrolled] = useState(false);
  const shown = useRef(new Animated.Value(visible ? 1 : 0)).current;
  // The swipe: how far down it is pulled (0 at rest), its height, what it holds scrolled to, and the newest props.
  const drag = useRef(new Animated.Value(0)).current;
  const [tall, setTall] = useState(1);
  const scrollY = useRef(0);
  const still = useRef(false);
  const at = useRef(0); // where the swipe has it
  const parts = useRef({ body: 0, foot: 0, pane: 0 }); // the tops of what scrolls and of the footer (0: none), in the sheet; in a pane (contentKey), the pane's top is added
  const live = useRef({ visible, onClose, tall, side, high: room });
  // `high`: where its foot stands, the keyboard's top while that is up.
  live.current = { visible, onClose, tall, side, high: room };
  // The newest onClosed, read when the closing ends.
  const closed = useRef(onClosed);
  closed.current = onClosed;
  // Only a sheet that was open closes: one drawn shut says nothing.
  const wasOpen = useRef(visible);

  useEffect(() => {
    if (visible) { setMounted(true); wasOpen.current = true; }
    let on = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!on) return;
      still.current = reduce;
      Animated.timing(shown, { toValue: visible ? 1 : 0, duration: reduce ? 0 : SPEED, easing: EASE, useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => {
        if (finished && !visible && on) { setMounted(false); setScrolled(false); drag.setValue(0); at.current = 0; scrollY.current = 0; if (wasOpen.current) { wasOpen.current = false; closed.current?.(); } }
      });
    });
    return () => { on = false; };
  }, [visible, shown, drag]);

  // Swipe down to close.
  const glide = (to: number) => { at.current = to; Animated.timing(drag, { toValue: to, duration: still.current ? 0 : SPEED, easing: EASE, useNativeDriver: Platform.OS !== 'web' }).start(); };
  const swipe = useMemo(() => PanResponder.create({
    // A press is left to what was pressed. 8 down takes the move, before a ScrollView under the finger does: from the
    // handle and title (up too), or from what it holds once that is at its top; never from the footer.
    onMoveShouldSetPanResponderCapture: (_e, g) => {
      const now = live.current;
      if (now.side === 'right' || !now.visible || ownDrag) return false;
      // Where the press started, in the sheet (at the screen's foot, `tall` high; dy counts from the press).
      const y = g.moveY - g.dy - (now.high - now.tall + at.current);
      if (parts.current.foot && y >= parts.current.pane + parts.current.foot) return false;
      const fromBody = y >= parts.current.pane + parts.current.body;
      return (!fromBody || scrollY.current <= 0) && swipes(g, fromBody);
    },
    onPanResponderGrant: () => drag.stopAnimation(),
    // dy counts from where the swipe was taken (8 or so down), so it doesn't jump by it.
    onPanResponderMove: (_e, g) => { at.current = follow(g.dy); drag.setValue(at.current); },
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_e, g) => {
      if (!letGo(follow(g.dy), g.vy, live.current.tall)) { glide(0); return; }
      glide(live.current.tall);
      live.current.onClose?.();
      // Kept open by the app (to ask first): it settles back.
      setTimeout(() => { if (live.current.visible) glide(0); }, SPEED + 50);
    },
    onPanResponderTerminate: () => glide(0),
  }).panHandlers, []); // eslint-disable-line react-hooks/exhaustive-deps

  const right = side === 'right';
  const named = typeof title === 'string' ? title : label;
  // The head, as Sheet.scss: its title is Title level 3 on a 24 line (titleSize, titleLine) in the title role's weight and
  // tracking, and the row takes no more room than that line: the Close keeps its 40 square, which reaches closeOverhang
  // (8) over the line and 8 under it. Drawn as a row as tall as the Close, pulled up and let down by that 8, with the
  // title 8 in from its top and foot: so the Close is inside its row, where every phone takes its press, and the row is
  // over what scrolls under it. A title of two lines makes it taller; the Close stays beside the first.
  const over = M.closeOverhang;
  const role = typeStyle('title', width, fonts);
  const titleType = { ...role, fontSize: M.titleSize, lineHeight: M.titleLine, letterSpacing: ((role.letterSpacing ?? 0) / (role.fontSize ?? M.titleSize)) * M.titleSize };
  // The room over what scrolls, inside it (the line where it is cut sits at its top). Under a head: headBelow (16, as a
  // Modal's). With no head (a sheet from the foot with no title), as Sheet.scss: what it holds starts 16 under the handle,
  // and the line is as far under the handle as the sheet's top is over it (paddingTop), so only the rest of that 16 is
  // inside what scrolls.
  const cutBelowOf = (words: React.ReactNode) => (words || right ? M.headBelow : M.handleBelow - M.paddingTop);
  const headingOf = (words: React.ReactNode, live: boolean) => (words ? (
    <RNText id={ live && id ? `${id}-title` : undefined } accessibilityRole="header" { ...({ 'aria-level': 2 } as object) } style={ [titleType, { color: colors.text }, { flex: 1, marginVertical: over }] }>{ words }</RNText>
  ) : null);
  const move = right
    ? { translateX: shown.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }
    : { translateY: Animated.add(shown.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }), drag) };
  // The dimmed page lightens as the sheet goes down.
  const dim = right ? shown : Animated.multiply(shown, drag.interpolate({ inputRange: [0, tall], outputRange: [1, 0], extrapolate: 'clamp' }));

  // contentKey: what it holds under its handle is drawn in a pane, and the pane it held before plays its way out
  // (windowSwap.tsx). The room its panes do not take: its padding, its 1 edge and, from the foot, its handle.
  const paneTop = right ? M.sidePadding + insets.top : M.paddingTop + M.handleHeight + M.handleBelow;
  const paneSide = right ? M.sidePadding : M.paddingX;
  const swapping = useWindowSwap(contentKey, { title, children, footer, footerNote }, visible, swap, swapFrom, {
    frameY: paneTop + 1 + (right ? 1 : 0) + (footer ? (right ? M.sidePadding : M.footerBelow) + under : 0), frameX: 2 * paneSide + (right ? 1 : 2),
    most: right ? height : room * 0.92,
    rtl: I18nManager.isRTL,
  }, named);
  // Its head, what scrolls and its footer: once, or once in each pane while the content is swapped. `live`: the one
  // that takes a press, a swipe and the ids; the one leaving is only drawn.
  const content = (c: { title?: React.ReactNode; children?: React.ReactNode; footer?: React.ReactNode; footerNote?: React.ReactNode }, live: boolean) => (
    <>
        { /* A Close you can see, beside its title (Patterns › Actions, rule 8). A sheet from the foot with no title
           draws no head at all, as on the web: what it holds starts 16 under the handle. A side sheet keeps its Close either way: it has no handle to swipe. */ }
        { headingOf(c.title, live) || right ? (
          <View testID={ live ? 'nurvus-sheet-head' : undefined } style={ { flexDirection: 'row', alignItems: 'flex-start', gap: M.headGap, minHeight: M.headHeight + 2 * over, marginTop: -over, marginBottom: M.headBelow - over, zIndex: 1 } }>
            { headingOf(c.title, live) ?? <View style={ { flex: 1 } } /> }
            { /* On a phone the sheet is 8 in, less than the Close's hang: its square stays inside the sheet, 1 short of its edge. */ }
            <FlushMax.Provider value={ (right ? M.sidePadding : M.paddingX) - 1 }>
              <Button type={ CLOSE.type } tone={ CLOSE.tone } size={ CLOSE.size } icon={ CLOSE.icon } flush={ CLOSE.flush } accessibilityLabel={ CLOSE.label } onPress={ () => onClose?.() } />
            </FlushMax.Provider>
          </View>
        ) : null }
        { /* A hairline where what scrolls is cut, once it has scrolled (CutLine: the one rule, a Modal's too): it takes the
           room under the head (headBelow), so it sits at the head's foot, in from each side as the content is, right on the cut, no
           space under it; clear at the top. What scrolls starts that room less the line's 1 under it. */ }
        <CutLine testID={ live ? 'nurvus-sheet-line' : undefined } shown={ live && scrolled } style={ { marginTop: -cutBelowOf(c.title) } } />
        { /* From edge to edge of the sheet, its content 16 in, so a focus ring or a row's fill at the side isn't cut. */ }
        { /* A swipe from here too, once it is scrolled to its top: so scrolling a long list never closes it. */ }
        <ScrollView keyboardShouldPersistTaps="handled" onLayout={ live ? (e) => { parts.current.body = e.nativeEvent.layout.y; } : undefined } onScroll={ live ? (e) => { scrollY.current = e.nativeEvent.contentOffset.y; setScrolled(e.nativeEvent.contentOffset.y > 0); } : undefined } scrollEventThrottle={ 16 } style={ [right ? { flex: 1 } : { flexGrow: 0, flexShrink: 1 }, { marginHorizontal: -M.paddingX, marginBottom: c.footer ? -4 : 0 }] } contentContainerStyle={ { paddingHorizontal: M.paddingX, paddingTop: cutBelowOf(c.title) - 1, paddingBottom: c.footer ? M.bodyBelowFooter + 4 : (right ? M.sidePadding : M.bodyBelow) + under } }>{ c.children }</ScrollView>
        { /* The footer: pinned under what scrolls, a hairline across the sheet above it; its buttons share the width, or stack when they don't fit (footer.tsx). */ }
        { c.footer ? (
          <Footer testID={ live ? 'nurvus-sheet-footer' : 'nurvus-sheet-footer-leaving' } onLayout={ live ? (e) => { parts.current.foot = e.nativeEvent.layout.y; } : undefined } footer={ c.footer } note={ c.footerNote } noteGap={ M.footerNoteGap } gap={ M.footerGap } pad={ M.paddingX } style={ { marginHorizontal: -M.paddingX, paddingHorizontal: M.paddingX, paddingTop: M.footerAbove, borderTopWidth: 1, borderColor: colors.border } } />
        ) : null }
    </>
  );

  return (
    // The Modal is the dialog (on the web, react-native-web draws it as role="dialog", aria-modal, and closes it on Esc):
    // it carries the name. Over the whole screen, the phone's bars too, so the insets below are the screen's.
    <Modal visible={ mounted } transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ () => onClose?.() } aria-label={ named }>
      <KeyboardAvoidingView testID="nurvus-sheet-keyboard" behavior="padding" style={ [{ flex: 1 }, right ? { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'stretch' } : { justifyContent: 'flex-end', alignItems: 'center' }] }>
        <Animated.View
          id={ id }
          testID="nurvus-sheet"
          // Takes focus as the web's sheet does (its tabIndex -1): react-native-web's Modal focuses it first.
          tabIndex={ -1 }
          accessibilityViewIsModal
          onAccessibilityEscape={ () => onClose?.() }
          onLayout={ (e) => { setTall(Math.max(1, e.nativeEvent.layout.height)); swapping.onBoxLayout(e); } }
          { ...swipe }
          style={ [
            { zIndex: 1, width: '100%', backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 1, boxShadow: shadows.xl, transform: [move] } as ViewStyle,
            right
              ? { maxWidth: M.sideMaxWidth, height: '100%', paddingTop: M.sidePadding + insets.top, paddingHorizontal: M.sidePadding, paddingBottom: footer ? M.sidePadding + under : 0, borderRightWidth: 0, borderTopLeftRadius: corner(M.radius, themeLook), borderBottomLeftRadius: corner(M.radius, themeLook) }
              : { maxWidth: M.maxWidth, maxHeight: room * 0.92, paddingTop: M.paddingTop, paddingHorizontal: M.paddingX, paddingBottom: footer ? M.footerBelow + under : 0, borderBottomWidth: 0, borderTopLeftRadius: corner(M.radius, themeLook), borderTopRightRadius: corner(M.radius, themeLook) },
            swapping.boxStyle,
            style,
          ] }
          { ...restProps }
        >
          { right ? null : (
            // Says "this is a sheet", and where a swipe down starts (with the title).
            <View testID="nurvus-sheet-handle" importantForAccessibility="no" accessibilityElementsHidden style={ { width: M.handleWidth, height: M.handleHeight, marginBottom: M.handleBelow, alignSelf: 'center', borderRadius: 9999, backgroundColor: colors['border-strong'] } } />
          ) }
          { contentKey === undefined ? content({ title, children, footer, footerNote }, true) : (
            <>
              { /* What it held, playing its way out: over the sheet, at the size it had, out of a press's and a screen reader's reach. */ }
              { swapping.leaving ? (
                <Animated.View key={ `pane-${swapping.leaving.key}` } aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={ [swapping.leavingStyle, { top: paneTop - 1 }] }>
                  <View style={ swapping.leavingSize }>{ content(swapping.leaving.content, false) }</View>
                </Animated.View>
              ) : null }
              <Animated.View key={ `pane-${contentKey}` } testID="nurvus-sheet-pane" onLayout={ (e) => { parts.current.pane = e.nativeEvent.layout.y; swapping.onPaneLayout(e); } } style={ [{ flexShrink: 1, minHeight: 0 }, right ? { flex: 1 } : null, swapping.arrivingStyle] }>
                <View style={ [{ flexShrink: 1, minHeight: 0 }, right ? { flex: 1 } : null] }>{ content({ title, children, footer, footerNote }, true) }</View>
              </Animated.View>
            </>
          ) }
          { /* Pulled up past its rest it gives a little: the page colour carries on under its foot (below the screen at rest). */ }
          { right ? null : <View importantForAccessibility="no" accessibilityElementsHidden style={ { pointerEvents: 'none', position: 'absolute', top: '100%', left: -1, right: -1, height: DRAG.resistPx, borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border, backgroundColor: colors.bg } } /> }
        </Animated.View>
        { /* The dimmed page behind, after the sheet in the page (drawn under it), so focus lands on the sheet first. */ }
        <Animated.View style={ { zIndex: 0, pointerEvents: visible ? 'auto' : 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: dim } }>
          { /* Not a stop for the keyboard or a screen reader: Esc, the back button or the escape gesture close it there.
             While the phone's keyboard is up, a press here puts it away and leaves the sheet open. */ }
          <Pressable accessible={ false } focusable={ false } importantForAccessibility="no" onPress={ () => { if (keys > 0) Keyboard.dismiss(); else onClose?.(); } } style={ { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.3)' } } />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
