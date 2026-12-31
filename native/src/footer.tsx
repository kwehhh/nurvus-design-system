import React, { useState } from 'react';
import { Text as RNText, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import metrics from './shared/metrics.json';
import { footerStacks, stackOrder } from './shared/footer';

// A Modal's and a Sheet's footer, as the web's (Modal.scss, Sheet.scss and src/useFooterStack.ts), from the same rule
// (shared/footer.ts, copied from NURVUS's src/footer.ts) and data (Button's stackGap). Its buttons sit side by side
// while each has room for its own width (its words, its icon, its 16 on each side) with the gap between, the shorter
// one taking what is left (the web's flex: 1 1 0 with min-width: max-content); otherwise they stack, full width, 8
// apart, the action on top: first in the order here, so a screen reader and a keyboard meet it first, as the eye does.
// React Native has no max-content, so each button's own width is measured: a copy of it at its own width, unseen and
// out of reach of a press, a screen reader and the keyboard, tells onLayout whenever that width changes (its words, its
// size, the typeface arriving, the phone's text size). The widths are rounded up, with half a point spare (the web's
// react-native-web reports whole pixels), so a label is never cut by a rounding. Until they are known, the buttons
// share the width (the first frame: the Modal and Sheet are still coming in).
// Measured rather than shared equally: an equal share cuts a long label short ("Create Your Account").

/** A footer's buttons, one by one, each with a key of its own: those in a fragment (<>Cancel Save</>) too. */
const buttonsOf = (nodes: React.ReactNode, at = ''): { key: string; node: React.ReactNode }[] =>
  React.Children.toArray(nodes).flatMap((node, i) => {
    const key = `${at}${React.isValidElement(node) && node.key !== null ? node.key : i}`;
    return React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment
      ? buttonsOf(node.props.children, `${key}/`)
      : [{ key, node }];
  });

/** A button's copy to measure: never pressed, never reached by the keyboard, never named twice by a screen reader. */
const unreachable = (node: React.ReactNode): React.ReactNode =>
  React.isValidElement<Record<string, unknown>>(node)
    ? React.cloneElement(node, { focusable: false, tabIndex: -1, accessible: false, testID: undefined, nativeID: undefined, id: undefined, onPress: undefined, onLongPress: undefined, onHold: undefined })
    : node;

export interface FooterProps {
  /** Its buttons: the way out, then the action. */
  footer: React.ReactNode;
  /** Between the buttons side by side: a Modal's footerGap, a Sheet's 12. */
  gap: number;
  /** The footer's padding at each side: its room is its width less these. */
  pad: number;
  /** One line above the buttons, 8 from them (noteGap), small and muted at the end: what the press will do. */
  note?: React.ReactNode;
  /** From the line to the buttons: the window's footerNoteGap. */
  noteGap?: number;
  /** Each at its own width at the right edge (a Modal from 640 wide up), not sharing the width. */
  atEnd?: boolean;
  /** The footer's own look: its hairline, padding and margins. */
  style: StyleProp<ViewStyle>;
  testID: string;
  /** Told where the footer lands too (a Sheet: a swipe never starts on its footer). */
  onLayout?: (event: LayoutChangeEvent) => void;
}

/** A Modal's or a Sheet's footer: its buttons in a row, or stacked when they don't fit side by side. */
export default function Footer({ footer, note, noteGap = 8, gap, pad, atEnd = false, style, testID, onLayout }: FooterProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const said = note === undefined || note === null || note === false || note === '' ? null : note;
  const buttons = buttonsOf(footer);
  const [own, setOwn] = useState<Record<string, number>>({});
  const [room, setRoom] = useState<number | null>(null);
  const known = buttons.every(({ key }) => own[key] !== undefined);
  const stacked = known && room !== null && footerStacks(buttons.map(({ key }) => own[key]), gap, room);
  const drawn = stacked ? stackOrder(buttons) : buttons;
  const measured = (key: string) => (event: LayoutChangeEvent) => {
    const width = Math.ceil(event.nativeEvent.layout.width + 0.5);
    setOwn((was) => (was[key] === width ? was : { ...was, [key]: width }));
  };

  const row: ViewStyle = stacked ? { flexDirection: 'column', gap: metrics.stackGap } : { flexDirection: 'row', justifyContent: atEnd ? 'flex-end' : 'flex-start', gap };
  const measure = (event: LayoutChangeEvent) => { setRoom(event.nativeEvent.layout.width - 2 * pad); onLayout?.(event); };
  // With a line above the buttons, the footer's hairline and room are over the line, and the buttons follow it.
  if (said !== null) {
    return (
      <View testID={ testID } onLayout={ measure } style={ style }>
        <View testID={ testID + '-note' } style={ { marginBottom: noteGap } }>
          { typeof said === 'string' || typeof said === 'number'
            ? <RNText style={ [typeStyle('caption', 0, fonts), face('sans', '400', fonts), { color: colors['text-muted'], textAlign: 'right' }] }>{ said }</RNText>
            : said }
        </View>
        <View style={ row }>{ inside() }</View>
      </View>
    );
  }
  return (
    <View testID={ testID } onLayout={ measure } style={ [style, row] }>
      { inside() }
    </View>
  );

  function inside() {
    return (
    <>
      { drawn.map(({ key, node }) => (
        <View key={ key } style={ atEnd ? { flexGrow: 0, flexShrink: 0 } : stacked ? undefined : { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: known ? own[key] : 0 } }>
          { node }
        </View>
      )) }
      { /* Each button at its own width, unseen: what it measures with nothing squeezing it, told again whenever it changes. */ }
      <View
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={ { position: 'absolute', top: 0, left: 0, flexDirection: 'row', opacity: 0, pointerEvents: 'none' } }
      >
        { buttons.map(({ key, node }) => (
          <View key={ key } onLayout={ measured(key) } style={ { flexGrow: 0, flexShrink: 0 } }>
            { unreachable(node) }
          </View>
        )) }
      </View>
    </>
    );
  }
}
