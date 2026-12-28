import React from 'react';
import { Platform, Pressable as RNPressable, View, type Insets, type PressableProps } from 'react-native';
import { touch } from './touch';

// The finger's reach on the web. A phone gives a control its reach with `hitSlop`; react-native-web ignores it, so in a
// browser a medium Button (40) was only 40 tall to a finger, under the 44 the web parts get from their ::after
// (Button.scss, `@media (pointer: coarse)`). Here the same reach is a box of its own inside the control, unseen and
// unread, hanging out past each edge by the slop: a press on it is a press on the control, as a press on anything in
// it is. Under a finger only (touch.ts), as the web's: a mouse keeps the control's drawn edge, so hover starts where
// the eye says it does. A control that clips what it holds (overflow: hidden) would clip its reach too: none of the
// parts that use this does.

type Sides = Required<Insets>;

const sidesOf = (slop: number | Insets): Sides =>
  typeof slop === 'number'
    ? { top: slop, bottom: slop, left: slop, right: slop }
    : { top: slop.top ?? 0, bottom: slop.bottom ?? 0, left: slop.left ?? 0, right: slop.right ?? 0 };

// An absolute box is placed from its parent's padding edge, inside the border: a control with a 1px edge would reach 1
// short on each side. Its border is added here, read once the box is in the page.
const pastBorder = ({ top, bottom, left, right }: Sides) => (node: unknown) => {
  const el = node as { parentElement?: Element | null; style?: Record<string, string> } | null;
  const view = (globalThis as { getComputedStyle?: (e: Element) => Record<string, string> }).getComputedStyle;
  if (!el || !el.parentElement || !el.style || !view) return;
  const edge = view(el.parentElement);
  const px = (v: string | undefined) => parseFloat(v ?? '0') || 0;
  el.style.top = `${-(top + px(edge.borderTopWidth))}px`;
  el.style.bottom = `${-(bottom + px(edge.borderBottomWidth))}px`;
  el.style.left = `${-(left + px(edge.borderLeftWidth))}px`;
  el.style.right = `${-(right + px(edge.borderRightWidth))}px`;
};

/**
 * The reach itself, for a control that is not a Pressable (a Slider's row): put it first inside the control. Nothing on
 * a phone (hitSlop does it there), nothing under a mouse, nothing where there is no slop.
 */
export function Reach({ slop }: { slop: number | Insets | null | undefined }) {
  if (Platform.OS !== 'web' || slop == null || !touch()) return null;
  const sides = sidesOf(slop);
  if (!(sides.top || sides.bottom || sides.left || sides.right)) return null;
  return (
    <View
      testID="nurvus-reach"
      aria-hidden
      ref={ pastBorder(sides) as unknown as React.Ref<View> }
      style={ { position: 'absolute', top: -sides.top, bottom: -sides.bottom, left: -sides.left, right: -sides.right } }
    />
  );
}

/**
 * React Native's Pressable, whose `hitSlop` also reaches on the web. The parts import it in place of React Native's
 * wherever they give a hitSlop; everything else about it is React Native's own.
 */
export const Pressable = React.forwardRef<View, PressableProps>(function Pressable({ hitSlop, children, ...rest }, ref) {
  if (Platform.OS !== 'web' || hitSlop == null) return <RNPressable ref={ ref } hitSlop={ hitSlop } { ...rest }>{ children }</RNPressable>;
  return (
    <RNPressable ref={ ref } hitSlop={ hitSlop } { ...rest }>
      { (state) => (
        <>
          <Reach slop={ hitSlop } />
          { typeof children === 'function' ? children(state) : children }
        </>
      ) }
    </RNPressable>
  );
});
