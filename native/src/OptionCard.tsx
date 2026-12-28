import React, { useState } from 'react';
import { Pressable, Text as RNText, View, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Icon, { type IconName } from './Icon';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type OptionCardEmphasis = 'fill' | 'outline';

export interface OptionCardProps extends Omit<PressableProps, 'children' | 'style' | 'onPress'> {
  /** The choice, in words: "I need work documented". */
  title: string;
  /** A quieter line under it: what choosing it means. */
  description?: string;
  /** An icon before the title (above the words when compact). */
  icon?: IconName;
  /** A small picture before the words (above them when compact): a ThemeSwatch for a theme, an Avatar for a person. It says nothing to screen readers by itself: the title does. */
  media?: React.ReactNode;
  /** Chosen or not, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Called with its value when it is chosen, and the event. */
  onChange?: (value: string, event: GestureResponderEvent) => void;
  /** What choosing it gives onChange. */
  value?: string;
  /** Two or three across: centred, the icon and title on a line, no disc. Only for a title of about three words. */
  compact?: boolean;
  /** How loudly it shows it is chosen: filled (on its own), or an accent edge (a choice inside another choice). */
  emphasis?: OptionCardEmphasis;
  /** Shown but not choosable. */
  disabled?: boolean;
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// OptionCard.scss: at least 48 tall, 12 above and below, 16 at the sides, 12 between its parts; a control's edge
// (border-strong), 12 corners, the page colour; hovered (a mouse), surface-hover. The title 16/24 at 600, the
// description 14/20 muted under it; the icon 20; the disc 20 round, a 1px edge, empty. Chosen (fill): all accent-fill,
// its words on-accent, the disc on-accent with an accent-fill check. Chosen (outline): its own ground, a 2px accent edge
// (a second pixel inside the first, so nothing moves) and an accent-fill disc. Compact: a tile, centred, 12 / 8 in, the
// icon on the title's line, no disc; chosen, accent-fill with a 1px ring of the page colour inside its edge. Keyboard
// focus: the 2px accent ring 2 out. Disabled: half strength.
const RADIUS = 12;

/**
 * One choice of a few, when each reads as a sentence: a radio button, drawn as a
 * card; a press anywhere on it chooses it. Chosen is never colour alone: the
 * screen reader's "selected", the ticked disc, and the fill (or the edge). Hold
 * the choice in the app (`checked` on the chosen card): a phone has no radio
 * groups, so only the card pressed changes by itself.
 */
export default function OptionCard({ title, description, icon, media, checked, onChange, value, compact = false, emphasis = 'fill', disabled, style, ...restProps }: OptionCardProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Held here when the caller doesn't hold it (the web's uncontrolled radio): chosen once pressed.
  const [own, setOwn] = useState(false);
  const on = checked ?? own;
  const solid = on && (compact || emphasis === 'fill');
  const ink = solid ? colors['on-accent'] : colors.text;
  const muted = solid ? colors['on-accent'] : colors['text-muted'];
  const glyph = icon ? <Icon name={ icon } size={ 20 } color={ ink } /> : null;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={ { checked: on, disabled: !!disabled } }
      // The web's name for the same state (react-native-web writes aria-* only): chosen or not, to a browser's screen reader.
      aria-checked={ on }
      accessibilityLabel={ title }
      { ...(description ? { accessibilityHint: description } : null) }
      disabled={ disabled }
      onPress={ (e) => {
        if (checked === undefined) setOwn(true);
        // A radio's value when it is given none is "on", as the web's input says.
        onChange?.(value ?? 'on', e);
      } }
      style={ (state) => {
        const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        return [
          { position: 'relative', flexDirection: compact ? 'column' : 'row', alignItems: 'center', justifyContent: compact ? 'center' : 'flex-start', gap: compact ? 0 : 12, minHeight: 48, paddingVertical: 12, paddingHorizontal: compact ? 8 : 16, borderWidth: 1, borderRadius: corner(RADIUS, themeLook), opacity: disabled ? 0.5 : 1 },
          // A block on the web (a flex label): its parent's whole width; compact, also flex: 1, so two or three in a row share it.
          compact ? { flex: 1, alignSelf: 'stretch' } : { alignSelf: 'stretch' },
          solid ? { borderColor: colors['accent-fill'], backgroundColor: colors['accent-fill'] }
            : on ? { borderColor: colors.accent, backgroundColor: hovered && !disabled ? colors['surface-hover'] : colors.bg }
              : { borderColor: colors['border-strong'], backgroundColor: hovered && !disabled ? colors['surface-hover'] : colors.bg },
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
          style,
        ] as StyleProp<ViewStyle>;
      } }
      { ...restProps }
    >
      { /* The second pixel of a chosen card's edge, inside the first: accent (outline), or the page colour (compact). */ }
      { on && (compact || emphasis === 'outline') ? (
        <View style={ { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 1, borderRadius: Math.max(0, corner(RADIUS, themeLook) - 1), borderColor: compact ? colors.bg : colors.accent } } />
      ) : null }
      { media ? <View style={ { flexShrink: 0, ...(compact ? { marginBottom: 8 } : null) } }>{ media }</View> : null }
      { compact ? null : glyph }
      <View style={ { flex: compact ? 0 : 1, minWidth: 0, alignItems: compact ? 'center' : 'stretch' } }>
        <View style={ compact ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 } : null }>
          { compact ? glyph : null }
          <RNText style={ [face('sans', '600', fonts), { fontSize: 16, lineHeight: 24, color: ink, textAlign: compact ? 'center' : 'left' }] }>{ title }</RNText>
        </View>
        { description ? <RNText style={ [face('sans', '400', fonts), { fontSize: 14, lineHeight: 20, color: muted, textAlign: compact ? 'center' : 'left' }] }>{ description }</RNText> : null }
      </View>
      { compact ? null : (
        <View style={ [{ width: 20, height: 20, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
          !on ? { borderColor: colors['border-strong'] }
            : emphasis === 'fill' ? { borderColor: colors['on-accent'], backgroundColor: colors['on-accent'] }
              : { borderColor: colors['accent-fill'], backgroundColor: colors['accent-fill'] }] }
        >
          <Icon name="check" size={ 14 } strokeWidth={ 3 } color={ !on ? 'transparent' : emphasis === 'fill' ? colors['accent-fill'] : colors['on-accent'] } />
        </View>
      ) }
    </Pressable>
  );
}
