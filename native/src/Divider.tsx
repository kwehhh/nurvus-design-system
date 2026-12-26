import { Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type DividerSpacing = 16 | 32;

export interface DividerProps extends Omit<ViewProps, 'children'> {
  /** Room above and below the rule: 32 between sections (Spacing: "sections"), 16 between groups inside one. */
  spacing?: DividerSpacing;
  /**
   * Words at the rule's start, the rule running on after them: where a stream of things changes day, or group
   * ("Thursday, December 4"). Screen readers hear them as the separator's name.
   */
  label?: string;
  /** Where the label sits: at the start (a group's name), or centred with the rule on both sides (a choice: "or"). */
  labelAlign?: 'start' | 'center';
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Divider.scss: a 1 hairline in the border colour, as wide as where it is put, with its room above and below (32, or
// 16). With a label: the words in caption (14/20), medium, muted, then the rule running on, 12 between; centred, the
// rule on both sides.
/**
 * A rule between two things that are not the same kind of thing: sections
 * whose only other separator is space, where space has not been enough. Not
 * between the rows of a list: a rule under every row turns a list into a
 * table. Screen readers say "separator"; with a label, a separator named by
 * it (the drawn words are hidden from them, so they are heard once).
 */
export default function Divider({ spacing = 32, label, labelAlign = 'start', style, ...restProps }: DividerProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const room = spacing === 16 ? 16 : 32;
  if (label) {
    const rule = <View style={ { flex: 1, height: 1, backgroundColor: colors.border } } />;
    return (
      <View
        accessible
        role="separator"
        aria-label={ label }
        testID="nurvus-divider"
        style={ [{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: room }, style] }
        { ...restProps }
      >
        { labelAlign === 'center' ? rule : null }
        <RNText aria-hidden style={ [typeStyle('caption', 0, fonts), face('sans', '500', fonts), { color: colors['text-muted'], flexShrink: 0 }] }>{ label }</RNText>
        { rule }
      </View>
    );
  }
  return (
    <View
      role="separator"
      testID="nurvus-divider"
      style={ [{ alignSelf: 'stretch', height: 1, marginVertical: room, borderTopWidth: 1, borderTopColor: colors.border }, style] }
      { ...restProps }
    />
  );
}
