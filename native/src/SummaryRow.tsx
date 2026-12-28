import React, { useState } from 'react';
import { Linking, Platform, Pressable, Text as RNText, View, type GestureResponderEvent, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { InheritContext, corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export interface SummaryRowProps extends Omit<PressableProps, 'children' | 'style' | 'onPress'> {
  /** What it is: "Waiting on you". One line; a long one ends in "…". */
  label: string;
  /** How many or how much: a count, an amount, a status. Figures line up (tabular). A long one wraps; the label keeps its words. */
  value: React.ReactNode;
  /** It needs someone to act: the value turns accent and bold. Only then, or it means nothing. */
  urgent?: boolean;
  /** Where the row leads: it becomes a link, with a chevron. */
  href?: string;
  /**
   * What the row does: it becomes a button, with a chevron. With `href` it is called first; call
   * `event.preventDefault()` in it to go there yourself (a screen of the app).
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** A hairline above it: every row after the first in a stack of them (the web draws it by itself between two rows that touch). */
  divided?: boolean;
  /** React Native styles for the row, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// SummaryRow.scss: at least 44 tall (12 above and below a 24 line), label and value 16 apart, both 16/24; the label
// keeps its words on one line (all but 96 of the row at most), the value takes the rest, muted, tabular, at the right,
// wrapping when long; urgent, the accent and semibold. A row that leads somewhere: a 16 chevron, muted, 8 from the
// value; it reaches 8 past the words each side (corners 8), so its fill has room and its words stay in line with the
// rows that do not; under the pointer, and under a finger, the surface's hover fill; a keyboard's focus the accent
// ring. The hairline above a divided row spans the words, not the reach.
const REACH = 8;
const VALUE_ROOM = 96;

/**
 * One line of a dashboard: what it is, how many or how much, and a way in.
 * With href it is a link and with onPress a button, so a screen reader says
 * the label and the value as its name ("Waiting on you 3, link"); without
 * either it is a plain row. `divided` draws the hairline between it and the
 * row above.
 */
export default function SummaryRow({ label, value, urgent = false, href, onPress, divided = false, style, ...restProps }: SummaryRowProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const [inner, setInner] = useState<number | null>(null);
  const action = Boolean(href || onPress);
  const web = Platform.OS === 'web';
  const type = typeStyle('body', 0, fonts);
  const ink = urgent ? colors.accent : colors['text-muted'];
  const figures: TextStyle = { ...type, ...(urgent ? face('sans', '600', fonts) : null), color: ink, fontVariant: ['tabular-nums'], textAlign: 'right' };
  const plain = typeof value === 'string' || typeof value === 'number';

  const body = (
    <>
      { divided ? <View pointerEvents="none" style={ { position: 'absolute', top: 0, left: action ? REACH : 0, right: action ? REACH : 0, height: 1, backgroundColor: colors.border } } /> : null }
      <RNText numberOfLines={ 1 } style={ [type, { color: colors.text, flexShrink: inner === null ? 1 : 0, maxWidth: inner === null ? undefined : Math.max(0, inner - VALUE_ROOM) }] }>{ label }</RNText>
      { plain ? (
        <RNText style={ [figures, { flex: 1, minWidth: 0 }] }>{ value }</RNText>
      ) : (
        <InheritContext.Provider value={ { color: ink, text: figures } }>
          <View style={ { flex: 1, minWidth: 0, alignItems: 'flex-end' } }>{ value }</View>
        </InheritContext.Provider>
      ) }
      { action ? <Icon name="chevron-right" size={ 16 } color={ colors['text-muted'] } style={ { marginLeft: -REACH, flexShrink: 0 } } /> : null }
    </>
  );
  const row: ViewStyle = { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 44, paddingVertical: 12 };
  // The words' own width: the row's, less the reach of a row that leads somewhere.
  const measure = (width: number) => setInner(width - (action ? 2 * REACH : 0));

  if (!action) {
    return (
      <View testID="nurvus-summary-row" onLayout={ (e) => measure(e.nativeEvent.layout.width) } style={ [row, style] } { ...(restProps as object) }>
        { body }
      </View>
    );
  }

  const press = (event: GestureResponderEvent) => {
    onPress?.(event);
    // The web follows its <a href> itself (unless onPress stopped it); a phone opens it here.
    if (web || !href || event.isDefaultPrevented?.()) return;
    Linking.openURL(href).catch(() => {
      // eslint-disable-next-line no-console
      console.warn(`[@nurvus/native] SummaryRow: nothing opens "${href}". For a screen in the app, go there in onPress and call event.preventDefault().`);
    });
  };
  const said = plain && value !== '' ? `${label} ${value}` : label;
  return (
    <Pressable
      testID="nurvus-summary-row"
      accessibilityRole={ href ? 'link' : 'button' }
      accessibilityLabel={ said }
      { ...(web && href ? { href } as object : null) }
      onPress={ press }
      onLayout={ (e) => measure(e.nativeEvent.layout.width) }
      style={ (state) => {
        const { hovered, pressed, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [
          row,
          { marginHorizontal: -REACH, paddingHorizontal: REACH, borderRadius: corner(8, look), backgroundColor: hovered || pressed ? colors['surface-hover'] : 'transparent' },
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
          style,
        ];
      } }
      { ...restProps }
    >
      { body }
    </Pressable>
  );
}
