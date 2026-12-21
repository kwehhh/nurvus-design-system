import { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Icon from './Icon';
import { mix, seeThrough } from './color';
import shadows from './shared/shadows.json';
import { TOAST_ICON, toastStore, type ToastState } from './shared/toast';
import { face, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';

export { toast, TOAST_MS } from './shared/toast';
export type { ToastTone } from './shared/toast';

export interface ToastHostProps extends Omit<ViewProps, 'children'> {
  /** React Native styles for the strip it shows in, after NURVUS's: `{ bottom: 80 }` lifts it over a tab bar (the web's --toast-bottom). */
  style?: StyleProp<ViewStyle>;
}

// ToastHost.scss: at the foot of the screen, 24 up (plus the phone's inset under its home bar), centred, 16 from the
// sides, up to 448 wide. A card in the page colour, a 1px edge in border, 12 corners, NURVUS's lg shadow; 8 / 8 / 8 / 16
// inside, 12 apart. The tone is one mark: its icon (18) in its colour on a 32 disc of that colour at 12% over the page.
// The words 14/20 at 500, 4 above and below. Dismiss: 32 square, 8 corners, text-muted, its cross 16; hovered the
// text's 8% wash and the text colour; 44 to a finger. It rises from below its own height and 24 more and fades in over
// 0.25s on cubic-bezier(0.2, 0.8, 0.2, 1), and back; with less motion, it only fades (linearly).
const SPEED = 250;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * Where toasts show: put one at the end of the app, once, as the last child of its root view (over the screens). Then
 * `toast.success('Saved')` or `toast.error('Could not save. Try again.')` from anywhere, no provider or prop needed. One
 * at a time, at the foot of the screen, for 4 seconds; a finger or the pointer on it keeps it there. Screen readers
 * hear the words, and Dismiss closes it.
 */
export default function ToastHost({ style, ...restProps }: ToastHostProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [state, setState] = useState<ToastState>(toastStore.get);
  const [still, setStill] = useState(false);
  const [height, setHeight] = useState(56);
  const shown = useRef(new Animated.Value(state.shown ? 1 : 0)).current;
  useEffect(() => toastStore.subscribe(setState), []);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setStill(v); });
    return () => { live = false; };
  }, []);
  const { message, tone, nonce } = state;
  useEffect(() => {
    Animated.timing(shown, { toValue: state.shown ? 1 : 0, duration: SPEED, easing: still ? Easing.linear : EASE, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [state.shown, still, shown]);
  // iOS has no live regions: each show is said once (a new nonce says the same words again, as the web's new span does).
  // On Android and the web the status below is the live region, its words a new Text per show for the same reason.
  useEffect(() => {
    if (Platform.OS === 'ios' && nonce && message) AccessibilityInfo.announceForAccessibility(message);
  }, [nonce, message]);

  const ink = colors[tone]; // each tone is a theme role of its name
  const web = Platform.OS === 'web';
  return (
    <View
      style={ [
        // Fixed to the window on the web, as the web's; on a phone over the root view it is the last child of.
        { pointerEvents: 'box-none', position: (web ? 'fixed' : 'absolute') as ViewStyle['position'], left: 0, right: 0, bottom: 24 + insets.bottom, zIndex: 60, alignItems: 'center', paddingHorizontal: 16 },
        style,
      ] }
      { ...restProps }
    >
      <Animated.View
        onLayout={ (e) => setHeight(e.nativeEvent.layout.height) }
        style={ {
          pointerEvents: state.shown ? 'auto' : 'none',
          opacity: shown,
          transform: still ? [] : [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [height + 24, 0] }) }],
          width: '100%',
          maxWidth: 448,
        } }
      >
        <View
          // A finger or the pointer on it keeps it (WCAG 2.2.1), as the web's hover and focus: the pointer's enter and
          // leave on the web (as the web's; they don't fire between its children, a Pressable's hover does), a
          // finger's touch on a phone. Dismiss's focus holds it too (below).
          { ...(web
            ? { onMouseEnter: toastStore.hold, onMouseLeave: toastStore.release }
            : { onTouchStart: toastStore.hold, onTouchEnd: toastStore.release, onTouchCancel: toastStore.release }) as ViewProps }
          style={ { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingRight: 8, paddingLeft: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.bg, boxShadow: shadows.lg } }
        >
          <View aria-hidden style={ { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: mix(ink, colors.bg, 0.12) } }>
            <Icon name={ TOAST_ICON[tone] } size={ 18 } color={ ink } />
          </View>
          <RNText role="status" accessibilityLiveRegion="polite" style={ [face('sans', '500', fonts), { flex: 1, minWidth: 0, marginVertical: 4, fontSize: 14, lineHeight: 20, color: colors.text }] }>
            { nonce ? <RNText key={ nonce }>{ message }</RNText> : null }
          </RNText>
          { state.shown ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              onPress={ toastStore.dismiss }
              // Focus on it keeps the toast too (a keyboard on the web, or a tablet's).
              onFocus={ toastStore.hold }
              onBlur={ toastStore.release }
              hitSlop={ touch() ? 6 : undefined }
              style={ (s) => {
                const { hovered, focused } = s as typeof s & { hovered?: boolean; focused?: boolean };
                return [
                  { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
                  hovered ? { backgroundColor: seeThrough(colors.text, 0.08) } : null,
                  focused ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
                ] as StyleProp<ViewStyle>;
              } }
            >
              { (s) => {
                const { hovered } = s as typeof s & { hovered?: boolean };
                return <Icon name="close" size={ 16 } color={ hovered ? colors.text : colors['text-muted'] } />;
              } }
            </Pressable>
          ) : null }
        </View>
      </Animated.View>
    </View>
  );
}
