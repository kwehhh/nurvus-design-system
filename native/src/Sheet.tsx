import React, { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Platform, Pressable, ScrollView, Text as RNText, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Button from './Button';
import Footer from './footer';
import shadows from './shared/shadows.json';
import sheetMetrics from './shared/sheetMetrics.json';
import { corner, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type SheetVariant = 'modal' | 'action';
export type SheetSide = 'bottom' | 'right';

export interface SheetProps extends Omit<ViewProps, 'children' | 'style'> {
  /** Shows it (it rises from the foot of the screen), or hides it (it drops away). */
  visible?: boolean;
  /** Called on Esc and on a click on the page behind it. Set visible to false in it. */
  onClose?: () => void;
  /** A heading at its top; the sheet is named by it. */
  title?: React.ReactNode;
  /** Its name for screen readers when it has no title ("Share this run"). */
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
  /** Its id; the title gets "<id>-title". */
  id?: string;
  /** React Native styles for the sheet, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Sheet.scss: over everything, the page behind dimmed (black at 30%) and closing it on a press. At the foot: as wide as
// the screen up to 640, up to 92% of its height; 8 above the handle, 16 at the sides, 16 under the content, inside what scrolls
// with it, plus the phone's inset under its home bar (John, 22 Dec 2026: the 48 outside it cut rows off); a 1px edge but at the foot, 12 corners at the top, the
// page colour, NURVUS's xl shadow; the handle 48 x 4, round, border-strong, 16 above the title; the title in the title
// role, 16 above what it holds, which scrolls when tall. side="right": the screen's whole height, up to 400 wide, 16 in
// (plus the insets), the edge but at the right, 12 corners at the left, Close beside the title, 16 under. It rises (or
// slides in) and the dim fades over 0.3s on the web's curve; none when the phone asks for less motion.
const SPEED = 300;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * A panel that rises from the foot of the screen over the page, for a short
 * task that belongs to the page under it: request changes, pick an action,
 * write a note. A modal: screen readers stay inside it, and a press on the
 * page behind, the back button (Android), Esc (the web) or the escape gesture
 * (iOS) closes it. On a wide screen it stays at the foot, up to 640 wide.
 * side="right": down the window's right edge instead, its whole height, with a
 * Close. Reads the phone's insets from react-native-safe-area-context's
 * SafeAreaProvider (an Expo app has one); without it, none.
 */
// Sheet's sizes and its Close, copied from NURVUS's own file by machine (shared/sheetMetrics.json).
const M = sheetMetrics;
const CLOSE = sheetMetrics.close as { type: 'ghost'; tone: 'muted'; size: 'medium'; icon: 'close'; label: string };

export default function Sheet({ visible = false, onClose, title, label, variant = 'modal', side = 'bottom', children, footer, id, style, ...restProps }: SheetProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width, height } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [mounted, setMounted] = useState(visible);
  // Whether what it holds has scrolled: then a hairline shows where it is cut (as the web Sheet's).
  const [scrolled, setScrolled] = useState(false);
  const shown = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (visible) setMounted(true);
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (!live) return;
      Animated.timing(shown, { toValue: visible ? 1 : 0, duration: still ? 0 : SPEED, easing: EASE, useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => {
        if (finished && !visible && live) { setMounted(false); setScrolled(false); }
      });
    });
    return () => { live = false; };
  }, [visible, shown]);

  const right = side === 'right';
  const named = typeof title === 'string' ? title : label;
  const heading = title ? (
    <RNText id={ id ? `${id}-title` : undefined } accessibilityRole="header" { ...({ 'aria-level': 2 } as object) } style={ [typeStyle('title', width, fonts), { color: colors.text }, { flex: 1 }] }>{ title }</RNText>
  ) : null;
  const move = right
    ? { translateX: shown.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }
    : { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) };

  return (
    // The Modal is the dialog (on the web, react-native-web draws it as role="dialog", aria-modal, and closes it on Esc):
    // it carries the name. Over the whole screen, the phone's bars too, so the insets below are the screen's.
    <Modal visible={ mounted } transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ () => onClose?.() } aria-label={ named }>
      <View style={ [{ flex: 1 }, right ? { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'stretch' } : { justifyContent: 'flex-end', alignItems: 'center' }] }>
        <Animated.View
          id={ id }
          testID="nurvus-sheet"
          // Takes focus as the web's sheet does (its tabIndex -1): react-native-web's Modal focuses it first.
          tabIndex={ -1 }
          accessibilityViewIsModal
          onAccessibilityEscape={ () => onClose?.() }
          style={ [
            { zIndex: 1, width: '100%', backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 1, boxShadow: shadows.xl, transform: [move] } as ViewStyle,
            right
              ? { maxWidth: M.sideMaxWidth, height: '100%', paddingTop: M.sidePadding + insets.top, paddingHorizontal: M.sidePadding, paddingBottom: footer ? M.sidePadding + insets.bottom : 0, borderRightWidth: 0, borderTopLeftRadius: corner(M.radius, themeLook), borderBottomLeftRadius: corner(M.radius, themeLook) }
              : { maxWidth: M.maxWidth, maxHeight: height * 0.92, paddingTop: M.paddingTop, paddingHorizontal: M.paddingX, paddingBottom: footer ? M.footerBelow + insets.bottom : 0, borderBottomWidth: 0, borderTopLeftRadius: corner(M.radius, themeLook), borderTopRightRadius: corner(M.radius, themeLook) },
            style,
          ] }
          { ...restProps }
        >
          { right ? null : (
            // Says "this is a sheet"; it is drawn, not dragged.
            <View importantForAccessibility="no" accessibilityElementsHidden style={ { width: M.handleWidth, height: M.handleHeight, marginBottom: M.handleBelow, alignSelf: 'center', borderRadius: 9999, backgroundColor: colors['border-strong'] } } />
          ) }
          { /* A Close you can see, beside its title, on every sheet (Patterns › Actions; John, 22 Dec 2026: "for a11y
             rules, all modals popovers need a close button"). It was a side sheet's alone. */ }
          <View style={ { flexDirection: 'row', alignItems: 'center', gap: M.headGap, marginBottom: M.headBelow } }>
            { heading ?? <View style={ { flex: 1 } } /> }
            <Button type={ CLOSE.type } tone={ CLOSE.tone } size={ CLOSE.size } icon={ CLOSE.icon } accessibilityLabel={ CLOSE.label } onPress={ () => onClose?.() } />
          </View>
          { /* A hairline where what scrolls is cut, once it has scrolled (John, 20 Dec 2026, FieldRun's notifications: "YES! C
             is perfect"): it takes the room under the head (headBelow), so it sits at the head's foot, 16 in from each side, right on the
             cut, no space under it; clear at the top. What scrolls starts that room less the line's 1 under it. */ }
          <View testID="nurvus-sheet-line" style={ { height: 1, marginTop: -M.headBelow, backgroundColor: scrolled ? colors.border : 'transparent' } } />
          { /* From edge to edge of the sheet, its content 16 in, so a focus ring or a row's fill at the side isn't cut. */ }
          <ScrollView onScroll={ (e) => setScrolled(e.nativeEvent.contentOffset.y > 0) } scrollEventThrottle={ 16 } style={ [right ? { flex: 1 } : { flexGrow: 0, flexShrink: 1 }, { marginHorizontal: -M.paddingX, marginBottom: footer ? -4 : 0 }] } contentContainerStyle={ { paddingHorizontal: M.paddingX, paddingTop: M.headBelow - 1, paddingBottom: footer ? M.bodyBelowFooter + 4 : (right ? M.sidePadding : M.bodyBelow) + insets.bottom } }>{ children }</ScrollView>
          { /* The footer: pinned under what scrolls, a hairline across the sheet above it; its buttons share the width, or stack when they don't fit (footer.tsx). */ }
          { footer ? (
            <Footer testID="nurvus-sheet-footer" footer={ footer } gap={ M.footerGap } pad={ M.paddingX } style={ { marginHorizontal: -M.paddingX, paddingHorizontal: M.paddingX, paddingTop: M.footerAbove, borderTopWidth: 1, borderColor: colors.border } } />
          ) : null }
        </Animated.View>
        { /* The dimmed page behind, after the sheet in the page (drawn under it), so focus lands on the sheet first. */ }
        <Animated.View style={ { zIndex: 0, pointerEvents: visible ? 'auto' : 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: shown } }>
          { /* Not a stop for the keyboard or a screen reader: Esc, the back button or the escape gesture close it there. */ }
          <Pressable accessible={ false } focusable={ false } importantForAccessibility="no" onPress={ () => onClose?.() } style={ { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.3)' } } />
        </Animated.View>
      </View>
    </Modal>
  );
}
