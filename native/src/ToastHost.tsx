import { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Icon from './Icon';
import { mix, seeThrough } from './color';
import shadows from './shared/shadows.json';
import { TOAST_ICON, toastStore, type ToastItem, type ToastState } from './shared/toast';
import { face, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export { toast, TOAST_MS, TOAST_MS_PER_WORD, TOAST_ACTION_MS, toastMsFor } from './shared/toast';
export type { ToastTone, ToastAction, ToastOptions } from './shared/toast';

export type ToastPlacement = 'bottom' | 'top';

export interface ToastHostProps extends Omit<ViewProps, 'children'> {
  /**
   * Where toasts show. `bottom`: at the foot of the screen. `top`: under the page's top bar, for a page with a bar
   * pinned at its foot (an action bar, an Island), so a message never covers the page's main action.
   */
  placement?: ToastPlacement;
  /**
   * With `placement="top"`: the bottom edge of the page's top bar, in px from the top of the window. The toast stands
   * 16 under it. With none, 16 under the top of the window.
   */
  topOffset?: number;
  /** React Native styles for the strip it shows in, after NURVUS's: `{ bottom: 80 }` lifts it over a tab bar (the web's --toast-bottom). */
  style?: StyleProp<ViewStyle>;
}

// ToastHost.scss: at the foot of the screen, 24 up (plus the phone's inset under its home bar), centred, 16 from the
// sides, up to 448 wide. A card in the page colour, a 1px edge in border, 12 corners, NURVUS's lg shadow; 8 / 8 / 8 / 16
// inside, 12 apart. The tone is one mark: its icon (18) in its colour on a 32 disc of that colour at 12% over the page.
// The words 14/20 at 500, 4 above and below. Dismiss: 32 square, 8 corners, text-muted, its cross 16; hovered the
// text's 8% wash and the text colour; 44 to a finger. It rises from below its own height and 24 more and fades in over
// 0.25s on cubic-bezier(0.2, 0.8, 0.2, 1), and back; with less motion, it only fades (linearly). Its one action (Undo):
// words in the accent, 14/20 at 600, 32 high, 8 at its sides, 8 corners; hovered the accent's 10% wash; 44 to a finger.
// At the top (placement="top", a bar is pinned at the page's foot): 16 under topOffset (with none, under the phone's
// inset at the top), 16 from the sides, and the same move mirrored: down from above, its own height and 24 more.
const SPEED = 250;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * Where toasts show: put one at the end of the app, once, as the last child of its root view (over the screens). Then
 * `toast.success('Saved')` or `toast.error('Could not save. Try again.')` from anywhere, no provider or prop needed. At
 * the foot of the screen, each for 3 seconds (longer words longer); a finger or the pointer on it keeps it there. One
 * card: with several waiting it shows the newest, and the one before it comes back when that one goes (the web stacks
 * them). Screen readers hear each one's words, and Dismiss closes the one shown. A toast can carry one action
 * (`toast.success('Note moved to Trash', { action: { label: 'Undo', onPress } })`): a button after the words, and it
 * stays at least 8 seconds.
 *
 * On a screen with a bar pinned at its foot, `placement="top"` shows it under the screen's top bar instead
 * (`topOffset`: that bar's bottom edge), coming from above: a message never covers the screen's main action.
 */
export default function ToastHost({ placement = 'bottom', topOffset, style, ...restProps }: ToastHostProps) {
  const top = placement === 'top';
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [state, setState] = useState<ToastState>(toastStore.get);
  const [still, setStill] = useState(false);
  const [height, setHeight] = useState(56);
  // The store keeps several (the web stacks them); this card is the newest still shown. The last one drawn is kept, so
  // it leaves with its words.
  const front = [...state.items].reverse().find((t) => t.shown);
  const last = useRef<ToastItem | null>(null);
  if (front) last.current = front;
  const on = !!front;
  const shown = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => toastStore.subscribe(setState), []);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setStill(v); });
    return () => { live = false; };
  }, []);
  const { message, tone } = last.current ?? { message: '', tone: 'success' as const };
  const action = last.current?.action;
  const said = state.said;
  useEffect(() => {
    Animated.timing(shown, { toValue: on ? 1 : 0, duration: SPEED, easing: still ? Easing.linear : EASE, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [on, still, shown]);
  // iOS has no live regions: each show is said once (a new id says the same words again, as the web's new span does).
  // On Android and the web the status below is the live region, its words a new Text per show for the same reason.
  useEffect(() => {
    if (Platform.OS === 'ios' && said?.message) AccessibilityInfo.announceForAccessibility(said.message);
  }, [said?.id, said?.message]);

  const ink = colors[tone]; // each tone is a theme role of its name
  const web = Platform.OS === 'web';
  return (
    <View
      style={ [
        // Fixed to the window on the web, as the web's; on a phone over the root view it is the last child of.
        { pointerEvents: 'box-none', position: (web ? 'fixed' : 'absolute') as ViewStyle['position'], left: 0, right: 0, zIndex: 60, alignItems: 'center', paddingHorizontal: 16 },
        top ? { top: (topOffset ?? insets.top) + 16 } : { bottom: 24 + insets.bottom },
        style,
      ] }
      { ...restProps }
    >
      <Animated.View
        onLayout={ (e) => setHeight(e.nativeEvent.layout.height) }
        style={ {
          pointerEvents: on ? 'auto' : 'none',
          opacity: shown,
          transform: still ? [] : [{ translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [top ? -(height + 24) : height + 24, 0] }) }],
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
            { last.current ? <RNText key={ last.current.id }>{ message }</RNText> : null }
          </RNText>
          { action ? (
            <Pressable
              accessibilityRole="button"
              disabled={ !front }
              onPress={ () => { if (front) toastStore.act(front.id); } }
              onFocus={ toastStore.hold }
              onBlur={ toastStore.release }
              hitSlop={ touch() ? 6 : undefined }
              style={ (s) => {
                const { hovered, focused } = s as typeof s & { hovered?: boolean; focused?: boolean };
                return [
                  { height: 32, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
                  hovered ? { backgroundColor: seeThrough(colors.accent, 0.1) } : null,
                  s.pressed ? { backgroundColor: seeThrough(colors.accent, 0.16) } : null,
                  byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
                ] as StyleProp<ViewStyle>;
              } }
            >
              <RNText style={ [face('sans', '600', fonts), { fontSize: 14, lineHeight: 20, color: colors.accent }] }>{ action.label }</RNText>
            </Pressable>
          ) : null }
          { front ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              onPress={ () => toastStore.dismiss(front.id) }
              // Focus on it keeps the toast too (a keyboard on the web, or a tablet's).
              onFocus={ toastStore.hold }
              onBlur={ toastStore.release }
              hitSlop={ touch() ? 6 : undefined }
              style={ (s) => {
                const { hovered, focused } = s as typeof s & { hovered?: boolean; focused?: boolean };
                return [
                  { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
                  hovered ? { backgroundColor: seeThrough(colors.text, 0.08) } : null,
                  byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
                ] as StyleProp<ViewStyle>;
              } }
            >
              { (s) => {
                const { hovered } = s as typeof s & { hovered?: boolean };
                return <Icon name="close" size={ 20 } color={ hovered ? colors.text : colors['text-muted'] } />;
              } }
            </Pressable>
          ) : null }
        </View>
      </Animated.View>
    </View>
  );
}
