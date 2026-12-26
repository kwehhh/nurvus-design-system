import React from 'react';
import { Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { seeThrough } from './color';
import { InText } from './Text';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';

/** The bubble's words: 13 on a 20 line, medium (Tooltip.scss). */
const WORDS = 13;

export interface TooltipBubbleProps extends Omit<ViewProps, 'children' | 'style'> {
  /** What it says. */
  children: React.ReactNode;
  /** A keyboard shortcut after the words, as key caps. */
  shortcut?: string[];
  /** Where it is put: the part that shows it says. */
  style?: StyleProp<ViewStyle>;
}

/** A tooltip's bubble, as every NURVUS tooltip draws it (Tooltip's, a Heatmap day's): the words, then the shortcut's key caps. Its place is the caller's. */
export default function TooltipBubble({ children, shortcut, style, ...rest }: TooltipBubbleProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Kbd.scss in a tooltip's 13: a cap's letters 0.8 of the words, the cap 1.6 of its letters tall and at least as
  // wide, 0.4 at its sides, corners 0.3, a hairline with a 2 foot; on the inverted bubble the page colour at 40% for
  // its edge, 12% for its fill, whole for its letter; caps 0.2 of the words apart.
  const em = WORDS * 0.8;
  return (
    <View
      style={ [{
        flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, paddingHorizontal: 8,
        borderRadius: corner(6, look), backgroundColor: colors.text,
        // Tooltip.scss.
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.22)',
      } as ViewStyle, style] }
      { ...rest }
    >
      <InText.Provider value>
        <RNText style={ [face('sans', '500', fonts), { flexShrink: 1, fontSize: WORDS, lineHeight: 20, color: colors.bg }] }>{ children }</RNText>
      </InText.Provider>
      { shortcut && shortcut.length > 0 ? (
        <View style={ { flexDirection: 'row', alignItems: 'center', gap: WORDS * 0.2 } }>
          { shortcut.map((cap, i) => (
            <View key={ i } testID="nurvus-tooltip-cap" style={ { minWidth: em * 1.6, height: em * 1.6, paddingHorizontal: em * 0.4, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderBottomWidth: 2, borderColor: seeThrough(colors.bg, 0.4), borderRadius: corner(em * 0.3, look), backgroundColor: seeThrough(colors.bg, 0.12) } }>
              <RNText numberOfLines={ 1 } style={ [face('sans', '500', fonts), { fontSize: em, lineHeight: em, color: colors.bg }] }>{ cap }</RNText>
            </View>
          )) }
        </View>
      ) : null }
    </View>
  );
}
