import React from 'react';
import { Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { mix, seeThrough } from './color';
import { face, useNurvusFonts, useNurvusTheme } from './theme';

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface TagProps extends Omit<ViewProps, 'children'> {
  /** Color: neutral (muted text) or one of the theme's accent / status colors. */
  tone?: TagTone;
  /** The label. */
  children?: React.ReactNode;
  /** React Native styles for the pill, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Tag.scss: 1 above and below, 8 at the sides, a 1px edge, fully round; 12/18 type at 500, on one line.
const LABEL: TextStyle = { fontSize: 12, lineHeight: 18 };

/**
 * A small pill for a status or label ("new", "preview", "demo"). The text and
 * the border take the tone's theme color; the fill is a faint tint of it.
 */
export default function Tag({ tone = 'neutral', children, style, ...restProps }: TagProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Tag.scss: the tone at 45% for the edge and 10% for the fill, both see-through; the words are the tone mixed with a
  // fifth of the text colour, so every tone keeps 4.5:1 on its own tint (and on a Panel's surface) in every theme.
  const color = tone === 'neutral' ? colors['text-muted'] : colors[tone];
  return (
    <View
      style={ [
        { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingVertical: 1, paddingHorizontal: 8, borderWidth: 1, borderRadius: 9999, borderColor: seeThrough(color, 0.45), backgroundColor: seeThrough(color, 0.1) },
        style,
      ] }
      { ...restProps }
    >
      <RNText numberOfLines={ 1 } style={ [LABEL, face('sans', '500', fonts), { color: mix(color, colors.text, 0.8) }] }>
        { children }
      </RNText>
    </View>
  );
}
