import React, { useContext } from 'react';
import { Platform, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { InText, TextSize } from './Text';
import { InheritContext, corner, face, useNurvusFonts, useNurvusTheme } from './theme';

export interface KbdProps extends Omit<ViewProps, 'children'> {
  /** The keys of a shortcut, in order: ['⌘', 'B']. Each is drawn as a key cap. */
  keys?: string[];
  /** One key, when there is only one (instead of keys). */
  children?: React.ReactNode;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Kbd.scss, whose sizes are in em: a cap's letters are 0.8 of the words around it (12.8 beside body's 16), and the cap
// is 1.6 of its own letters tall and at least as wide, 0.4 at its sides, corners 0.3; a hairline all round with a 2
// foot, on the surface colour; letters medium, in the text colour; caps 0.2 of the words apart. A phone has no em: the
// words around it are the Text it sits in, else the type the part it sits in hands down (a Button's), else body's 16.
/**
 * A keyboard key, or a shortcut of several (⌘ B), drawn as key caps, sized by
 * the words around it. A key cap is a label, not a control: its edge has no
 * contrast minimum, its letters keep the text's.
 */
export default function Kbd({ keys, children, style, ...restProps }: KbdProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const inherited = useContext(InheritContext);
  // In a sentence (a Text): its words' size, and on the web a box in the line, as the web's inline-flex.
  const inLine = useContext(InText);
  const around = useContext(TextSize) ?? inherited.text?.fontSize ?? 16;
  const em = around * 0.8;
  const caps = keys && keys.length ? keys : [children];
  return (
    <View testID="nurvus-kbd" style={ [{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: around * 0.2 }, inLine && Platform.OS === 'web' ? { display: 'inline-flex', verticalAlign: 'baseline' } as unknown as ViewStyle : null, style] } { ...restProps }>
      { caps.map((key, i) => (
        <View
          key={ i }
          style={ {
            minWidth: em * 1.6,
            height: em * 1.6,
            paddingHorizontal: em * 0.4,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderBottomWidth: 2,
            borderColor: colors.border,
            borderRadius: corner(em * 0.3, look),
            backgroundColor: colors.surface,
          } }
        >
          <RNText numberOfLines={ 1 } style={ [face('sans', '500', fonts), { fontSize: em, lineHeight: em, color: colors.text }] }>{ key }</RNText>
        </View>
      )) }
    </View>
  );
}
