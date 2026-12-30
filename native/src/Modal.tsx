import React, { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal as RNModal, Platform, Pressable, ScrollView, Text as RNText, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Button from './Button';
import CutLine from './CutLine';
import Footer from './footer';
import metrics from './shared/modalMetrics.json';
import motion from './shared/motion.json';
import shadows from './shared/shadows.json';
import { BEVEL_FRAME, FlushMax, TitleBarFill, TitleBarInk } from './Bevel';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type ModalSize = 'small' | 'medium' | 'large';

export interface ModalProps extends Omit<ViewProps, 'children' | 'style'> {
  /** Shows it (it grows in from 60%, starting 40% of its height lower), or hides it (it sinks away as it fades). */
  visible?: boolean;
  /** Called on Esc, on its Close and on a click on the page behind it. Set visible to false in it. */
  onClose?: () => void;
  /** A heading at its top, with a Close beside it; the modal is named by it. */
  title?: React.ReactNode;
  /** Its name for screen readers when it has no title ("Your account"). Or pass aria-labelledby, for words in it. */
  label?: string;
  /** How wide it gets at most: small 400 (a question), medium 460 (a panel: the Account Panel's), large 640 (a form). */
  size?: ModalSize;
  /** What it holds. A tall one scrolls inside the modal. */
  children?: React.ReactNode;
  /**
   * What stays at its foot while the rest scrolls: the way out on the left, the action on the right
   * (Cancel, then Save), under a hairline: sharing the width on a phone, each at least its own width, at the right edge from 640 wide up.
   * When they don't fit side by side they stack, full width, the action on top (first for a screen reader too). Always in reach, the keyboard up too. Patterns › Actions.
   */
  footer?: React.ReactNode;
  /** Its id; the title gets "<id>-title". */
  id?: string;
  /** React Native styles for the modal, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Modal.scss, from the same numbers (shared/modalMetrics.json and shared/motion.json, copied from NURVUS by
// build.mjs): over everything, the page behind dimmed (black at 30%) and closing it on a press; the modal in the
// middle, 16 clear of every edge plus a phone's insets, as wide as that leaves up to its size's width (400, 460,
// 640), 16 in on every side at every width, a 1px edge, 12 corners, the raised colour (the lighter of the page and the card: white in a light theme), NURVUS's xl shadow; its title in the
// title (Title level 3: 18 on a 24 line, semibold) with Close beside it, 16 above what it holds, which scrolls when tall; the head is as tall as
// the title's line, the Close's 40 square reaching 8 over and under it (metrics: titleSize, titleLine, headHeight, closeOverhang). It opens by growing from 60% of
// its size, starting 40% of its own height lower and see-through, in 0.3s on the web's curve, and leaves sinking 12%
// to 90% as it fades, in 0.2s ease-in; the dim fades with it. When the phone asks for less motion, a fade alone:
// 0.15s in, 0.1s out.
// A footer, as a Sheet's: pinned under what scrolls, a hairline across the modal above it, 16 over its buttons, 12
// apart: sharing the width on a phone, each at least its own width, each its own width at the right edge from 640 wide
// up; stacked, full width, 8 apart, the action on top, when they don't fit side by side (footer.tsx); what scrolls
// keeps as much above the hairline.
const { in: IN, out: OUT, reducedMotion: CALM } = motion.modal;
const ease = ([a, b, c, d]: number[]) => Easing.bezier(a, b, c, d);
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * A panel in the middle of the screen over the dimmed page, for something to read or do before going back to the
 * page: a question, a short form, a person's account. A modal: screen readers stay inside it, and a press on the page
 * behind, its Close, the back button (Android), Esc (the web) or the escape gesture (iOS) closes it. It opens by
 * growing from 60% of its size, starting 40% of its own height lower, in 0.3s, and leaves in 0.2s (a fade alone when
 * the phone asks for less motion). On a phone it takes the screen's width, 16 from each edge. Reads the phone's
 * insets from react-native-safe-area-context's SafeAreaProvider (an Expo app has one); without it, none.
 */
export default function Modal({ visible = false, onClose, title, label, size = 'medium', children, footer, id, style, ...restProps }: ModalProps) {
  const { colors, look: themeLook, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [mounted, setMounted] = useState(visible);
  // Which way it moves (in: from 60%, 40% lower; out: to 90%, 12% lower), and whether the phone asks for less motion.
  const [leaving, setLeaving] = useState(!visible);
  const [still, setStill] = useState(false);
  // Its own height, for "40% of its own height" (a transform in React Native moves by points).
  const [height, setHeight] = useState(0);
  const shown = useRef(new Animated.Value(visible ? 1 : 0)).current;
  // Whether what it holds has scrolled: then a hairline shows where it is cut, under its head (as the web Modal's).
  const [scrolled, setScrolled] = useState(false);
  if (!mounted && scrolled) setScrolled(false);

  useEffect(() => {
    if (visible) setMounted(true);
    setLeaving(!visible);
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((calm) => {
      if (!live) return;
      setStill(calm);
      const duration = visible ? (calm ? CALM.inMs : IN.ms) : (calm ? CALM.outMs : OUT.ms);
      Animated.timing(shown, { toValue: visible ? 1 : 0, duration, easing: ease(visible ? IN.easing : OUT.easing), useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => {
        if (finished && !visible && live) setMounted(false);
      });
    });
    return () => { live = false; };
  }, [visible, shown]);

  const named = typeof title === 'string' ? title : label;
  const away = leaving ? OUT.to : IN.from;
  const at = (rest: number, from: number) => shown.interpolate({ inputRange: [0, 1], outputRange: [from, rest] });
  const moving = {
    opacity: at(1, away.opacity),
    transform: still ? [] : [{ translateY: at(0, away.translateY * height) }, { scale: at(1, away.scale) }],
  };
  // A name alone is a phone's number; from wideFrom up (640, where a phone ends: shared/phone.ts) its Wide twin holds.
  const wide = width >= metrics.wideFrom;
  const edge = wide ? metrics.edgeWide : metrics.edge;
  const pad = wide ? metrics.paddingWide : metrics.padding;
  const headBelow = wide ? metrics.headBelowWide : metrics.headBelow;
  // The footer is framed as the window is: from its hairline to the buttons is the window's own padding (footerAbove),
  // the same as under them and beside them; what scrolls keeps bodyBelowFooter over the hairline.
  const footerAbove = wide ? metrics.footerAboveWide : metrics.footerAbove;
  const bodyBelowFooter = wide ? metrics.bodyBelowFooterWide : metrics.bodyBelowFooter;
  // A theme with title bars (look.titleBar), as Modal.scss: the head is the window's bar, across the top inside the frame,
  // the title in the ui font at caption size and the Close in the bar's words.
  const bar = themeLook.titleBar;
  const reach = bar ? pad - (themeLook.bevel ? BEVEL_FRAME : 0) : 0;
  // The head, as Modal.scss: its title is Title level 3 on a 24 line (titleSize, titleLine) in the title role's weight and
  // tracking, and the row takes no more room than that line: the Close keeps its 40 square, which reaches closeOverhang
  // (8) over the line and 8 under it. Drawn as a row as tall as the Close, pulled up and let down by that 8, with the
  // title 8 in from its top and foot: so the Close is inside its row, where every phone takes its press, and the row is
  // over what scrolls under it. A title of two lines makes it taller; the Close stays beside the first. In a title bar
  // the bar is as tall as its Close, and nothing reaches out.
  const over = bar ? 0 : metrics.closeOverhang;
  const role = typeStyle('title', width, fonts);
  const titleType = { ...role, fontSize: metrics.titleSize, lineHeight: metrics.titleLine, letterSpacing: ((role.letterSpacing ?? 0) / (role.fontSize ?? metrics.titleSize)) * metrics.titleSize };

  return (
    // React Native's Modal is the dialog (on the web, react-native-web draws it as role="dialog", aria-modal, and closes it on Esc):
    // it carries the name. Over the whole screen, the phone's bars too, so the insets below are the screen's.
    <RNModal visible={ mounted } transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ () => onClose?.() } aria-label={ named }>
      <View style={ { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: edge + insets.top, paddingBottom: edge + insets.bottom, paddingLeft: edge + insets.left, paddingRight: edge + insets.right } }>
        <Animated.View
          id={ id }
          testID="nurvus-modal"
          // Takes focus as the web's modal does (its tabIndex -1): react-native-web's Modal focuses it first.
          tabIndex={ -1 }
          accessibilityViewIsModal
          onAccessibilityEscape={ () => onClose?.() }
          onLayout={ (e) => setHeight(e.nativeEvent.layout.height) }
          style={ [
            {
              zIndex: 1, width: '100%', maxWidth: metrics.sizes[size].maxWidth, maxHeight: '100%', padding: pad,
              backgroundColor: themeLook.bevel ? themeLook.bevel.face : colors.raised, borderColor: themeLook.bevel ? 'transparent' : colors.border, borderWidth: 1, borderRadius: corner(metrics.radius, themeLook), boxShadow: bevelShadows ? bevelShadows.raised : shadows.xl,
              // The web's outline: none: focus on the modal itself is for a screen reader to say, not a ring to draw.
              outlineWidth: 0,
            } as ViewStyle,
            moving,
            style,
          ] }
          { ...restProps }
        >
          { title ? (
            <View testID="nurvus-modal-head" style={ [{ flexDirection: 'row', alignItems: bar ? 'center' : 'flex-start', gap: 8, minHeight: metrics.headHeight + 2 * over, marginTop: -over, marginBottom: headBelow - over, zIndex: over ? 1 : undefined }, bar ? { marginTop: -reach, marginHorizontal: -reach, paddingVertical: 2, paddingHorizontal: 4 } : null] }>
              { bar ? <TitleBarFill bar={ bar } /> : null }
              <RNText id={ id ? `${id}-title` : undefined } accessibilityRole="header" { ...({ 'aria-level': 2 } as object) } style={ [titleType, { color: colors.text, flex: 1, marginVertical: over }, bar ? [typeStyle('caption', width, fonts), face('ui', '600', fonts), { color: bar.text }] : null] }>{ title }</RNText>
              <TitleBarInk.Provider value={ bar?.text }>
                { /* On a phone the modal is 8 in, less than the Close's hang: its square stays inside the modal. */ }
                <FlushMax.Provider value={ pad }>
                  <Button type="ghost" tone="muted" icon="close" flush={ bar ? undefined : 'end' } accessibilityLabel="Close" onPress={ () => onClose?.() } />
                </FlushMax.Provider>
              </TitleBarInk.Provider>
            </View>
          ) : null }
          { /* A hairline where what scrolls is cut, once it has scrolled (CutLine: the one rule, a Sheet's too): it takes the
             room under the head (headBelow), so it sits at the head's foot, as wide as what the modal holds, right on the
             cut; clear at the top. What scrolls starts that room less the line's 1 under it. No title, no head, no line. */ }
          { title ? <CutLine testID="nurvus-modal-line" shown={ scrolled } style={ { marginTop: -headBelow } } /> : null }
          <ScrollView onScroll={ (e) => setScrolled(e.nativeEvent.contentOffset.y > 0) } scrollEventThrottle={ 16 } style={ { flexGrow: 0, flexShrink: 1 } } contentContainerStyle={ { paddingTop: title ? headBelow - 1 : 0, paddingBottom: footer ? bodyBelowFooter : 0 } }>{ children }</ScrollView>
          { /* The footer: pinned under what scrolls, a hairline across the modal above it; its buttons share the width on a phone, at the right edge from 640 wide, stacked when they don't fit. */ }
          { footer ? (
            <Footer testID="nurvus-modal-footer" footer={ footer } gap={ metrics.footerGap } pad={ pad } atEnd={ wide } style={ { marginHorizontal: -pad, paddingHorizontal: pad, paddingTop: footerAbove, borderTopWidth: 1, borderColor: colors.border } } />
          ) : null }
        </Animated.View>
        { /* The dimmed page behind, after the modal in the page (drawn under it), so focus lands on the modal first. */ }
        <Animated.View style={ { zIndex: 0, pointerEvents: visible ? 'auto' : 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: shown } }>
          { /* Not a stop for the keyboard or a screen reader: Esc, the back button or the escape gesture close it there. */ }
          <Pressable accessible={ false } focusable={ false } importantForAccessibility="no" onPress={ () => onClose?.() } style={ { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.3)' } } />
        </Animated.View>
      </View>
    </RNModal>
  );
}
