import React, { useState } from 'react';
import { Pressable, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { corner, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { mix } from './color';
import { byKeys } from './byKeys';
import checkboxMetrics from './shared/checkboxMetrics.json';

export type CheckboxSize = 'medium' | 'large';

export interface CheckboxProps extends Omit<PressableProps, 'children' | 'style' | 'onPress'> {
  /** The words beside the box. Pressing them ticks it too. Words (a string or a number) are set in the label's 14/20; anything else, a row with a picture or words beside a Tag, is drawn as it is, so give it an `accessibilityLabel`. The row is as wide as its words; `style={ { alignSelf: 'stretch' } }` makes it its holder's width, and what you passed fills the room after the box. */
  label: React.ReactNode;
  /** A quieter line under the label. Screen readers hear it once, as the description: the label alone is the name. Pressing it ticks the box too. */
  hint?: string;
  /**
   * What follows the label on its line, 8 from the words: a small Tag that says something about the row ("Linked",
   * "In Trash"). It keeps its place at the line's start when the label wraps. Screen readers hear its words (a string,
   * or an element whose children are words, as a Tag's) after the name, before the hint. Pressing it ticks the box too.
   */
  trailing?: React.ReactNode;
  /** Ticked or not, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Neither: some of the things it stands for are ticked ("Select all" when some are). */
  indeterminate?: boolean;
  /** No fill of its own while off, so the card it sits on shows through (a coloured note). Its edge takes a tenth of the text colour (it meets the ground directly), so it clears 3:1 on the page and a Panel in every theme; the tick and the fill once ticked stay as they are. */
  seeThrough?: boolean;
  /** The box: 16 unless asked (`medium`), which sits with the label's 14 words on their 20 line; `large` is 20, for a checkbox that stands alone or must be easier to hit. The words, the gap and the row's height are the same in both. */
  size?: CheckboxSize;
  /** Called with the new value, and the event. */
  onChange?: (checked: boolean, event: GestureResponderEvent) => void;
  /** React Native styles for the row, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Checkbox.scss: a 16 box, 2 down its words' 20 line (large: a 20 box, as tall as the line) (1.5 edge in the strong border colour, 4 corners, the page colour inside) and its words, 8
// apart; ticked or neither, the box fills with the accent and shows the check or the dash (12, a 3 line; 14 in a large box) in the words'
// colour on it. Words 14/20, the hint 12/16 muted, 4 under. Hovered (a mouse): the edge goes muted. On a touch screen
// the row is 44 tall: 12 above and below the words' line (the web's pointer: coarse; a phone always is one); with a
// second line (a hint, or a label that wraps) the words are 40 already: every row is its words with 4 above and below
// and at least 44, the words and box centred together in it (checkboxMetrics.json, touchPadTwoLines, fingerTarget).
// Sizes: shared/checkboxMetrics.json (Checkbox's metrics.json, copied).
// (No DOM types here: on the web, react-native-web's page has matchMedia on globalThis.)

/**
 * A checkbox, drawn: the whole row (box and words) is one press target, so a
 * press anywhere on it ticks the box. Screen readers hear a checkbox named by
 * its label, with the hint as its description, and "mixed" when it is neither.
 */
export default function Checkbox({ label, hint, trailing, checked, indeterminate = false, seeThrough = false, size = 'medium', onChange, disabled, style, ...restProps }: CheckboxProps) {
  const { colors, look: themeLook, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  // Held here when the caller doesn't hold it (the web's uncontrolled input).
  const [own, setOwn] = useState(false);
  const on = checked ?? own;
  const filled = on || indeterminate;
  const { box, tick } = checkboxMetrics.sizes[size] ?? checkboxMetrics.sizes.medium;
  const words = typeStyle('caption', width, fonts);
  // Words are set in the label's type. Anything else (a row with a picture, words beside a Tag) is drawn as it is: a
  // View inside a Text does not draw on a phone, and what has its own type keeps it.
  const plain = typeof label === 'string' || typeof label === 'number';
  // What follows the label, in words, for a screen reader: its own when it is words, a Tag's when it is one.
  const after = typeof trailing === 'string' ? trailing : React.isValidElement(trailing) && typeof (trailing.props as { children?: unknown }).children === 'string' ? (trailing.props as { children: string }).children : '';
  const told = [after, hint].filter(Boolean).join('. ');
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={ { checked: indeterminate ? 'mixed' : on, disabled: !!disabled } }
      // The same state under the web's names: react-native-web writes aria-* into the page and leaves accessibilityState out,
      // so without these a browser's screen reader hears a checkbox and never whether it is ticked. A phone reads either.
      aria-checked={ indeterminate ? 'mixed' : on }
      aria-disabled={ !!disabled }
      { ...(typeof label === 'string' ? { accessibilityLabel: label } : null) }
      { ...(told ? { accessibilityHint: told } : null) }
      disabled={ disabled }
      onPress={ (e) => {
        if (checked === undefined) setOwn(!on);
        onChange?.(!on, e);
      } }
      style={ [{ alignSelf: 'flex-start', justifyContent: 'center', minHeight: touch() ? checkboxMetrics.fingerTarget : undefined, paddingVertical: touch() ? checkboxMetrics.touchPadTwoLines : 0, opacity: disabled ? 0.5 : 1 }, style] }
      { ...restProps }
    >
      { (state) => {
        const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return (
          <View testID="nurvus-checkbox-row" style={ { flexDirection: 'row', alignItems: 'flex-start', gap: checkboxMetrics.gap } }>
            <View
              style={ [
                { width: box, height: box, marginTop: (checkboxMetrics.line - box) / 2, borderRadius: corner(4, themeLook), borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
                filled ? { borderColor: colors['accent-fill'], backgroundColor: colors['accent-fill'] } : { borderColor: hovered && !disabled ? colors['text-muted'] : seeThrough ? mix(colors['border-strong'], colors.text, 0.9) : colors['border-strong'], backgroundColor: seeThrough ? 'transparent' : colors.bg },
                // A bevelled theme (look.bevel), as Checkbox.scss: the box sunk like a field, inside its edge.
                bevelShadows ? { boxShadow: bevelShadows.field } : null,
                byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
              ] }
            >
              { filled ? <Icon name={ indeterminate ? 'remove' : 'check' } size={ tick } strokeWidth={ 3 } color={ colors['on-accent'] } /> : null }
            </View>
            <View testID="nurvus-checkbox-words" style={ [{ flexShrink: 1, gap: 4 }, plain ? null : { flexGrow: 1 }] }>
              { trailing ? (
                <View testID="nurvus-checkbox-line" style={ { flexDirection: 'row', alignItems: 'flex-start', gap: checkboxMetrics.trailingGap } }>
                  { plain ? <RNText style={ [words, { color: colors.text, flexShrink: 1 }] }>{ label }</RNText> : label }
                  <View style={ { flexShrink: 0, minHeight: checkboxMetrics.line, justifyContent: 'center' } }>{ trailing }</View>
                </View>
              ) : plain ? <RNText style={ [words, { color: colors.text }] }>{ label }</RNText> : label }
              { hint ? <RNText style={ [typeStyle('hint', 0, fonts), { color: colors['text-muted'] }] }>{ hint }</RNText> : null }
            </View>
          </View>
        );
      } }
    </Pressable>
  );
}
