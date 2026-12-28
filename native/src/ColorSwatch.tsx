import { useState } from 'react';
import { Pressable, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Icon from './Icon';
import { COLOR_SWATCH, colorSwatchInk, colorSwatchRecent } from './shared/colorSwatch';
import { useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

/** One colour to choose: its value, its name (what screen readers say) and the colour itself. */
export interface ColorSwatchOption {
  /** What onChange gets ("sun"). */
  value: string;
  /** Its name, said by screen readers ("Sun"); on the web also its tooltip. */
  name: string;
  /** The colour of its dot, as CSS takes it: '#FFEFBA', 'rgb(…)', or a variable of the app's ('var(--note-sun)'). */
  color: string;
  /** The tick's colour on this dot. Left out: black or white, whichever stands out more from a colour NURVUS can read (#hex, rgb()); the theme's text colour for a variable. */
  ink?: string;
}

export interface ColorSwatchProps extends Omit<ViewProps, 'children'> {
  /** The colours, in order (WordMe.sh's notes: paper, sun, mint, sky, rose, slate). */
  options: ColorSwatchOption[];
  /** What is being chosen, read with the group ("Note colour"). */
  label: string;
  /** The chosen value. Leave it out to let the group keep its own (from `defaultValue`). */
  value?: string;
  /** The first choice when the group keeps its own. The first option's if you leave it out. */
  defaultValue?: string;
  /** Called with a colour's value when it is chosen (a press). A color of the person's own comes as its code ('#00A3A3'). */
  onChange?: (value: string) => void;
  /** Colors of the person's own to draw after the named ones, newest first, as codes ('#00A3A3'): the ones the app remembers. Each is chosen like a named one. */
  recent?: string[];
  /** React Native styles for the group, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// ColorSwatch.scss, from the same numbers (src/colorSwatch.ts's COLOR_SWATCH, copied): each option a 32 circle to press,
// 4 apart, wrapping; in it a dot of 24, the colour edged 1 in border-strong; the chosen one a 2 ring in the accent, 2
// clear of the dot, and a tick of 16 (black or white for the dot, or the app's ink); under the pointer (the web) the ring
// in border-strong; a keyboard's focus (the web) the accent ring, 2 out. Nothing changes size or place.
const { dot, edge, ring, target, between, tick } = COLOR_SWATCH;

/**
 * One colour from a few: round dots, the chosen one marked by a tick and a ring in the accent, so it is never told by
 * its colour alone. A radio group to screen readers, each dot a radio named by its colour's name. A phone has no arrow
 * keys: a screen reader moves from dot to dot, and a double tap chooses.
 */
export default function ColorSwatch({
  options = [],
  label,
  value,
  defaultValue,
  onChange,
  recent,
  style,
  ...restProps
}: ColorSwatchProps) {
  const { colors } = useNurvusTheme();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const current = value === undefined ? own : value;
  return (
    <View
      role="radiogroup"
      aria-label={ label }
      style={ [{ flexDirection: 'row', flexWrap: 'wrap', gap: between, alignSelf: 'flex-start', maxWidth: '100%' }, style] }
      { ...restProps }
    >
      { [...options, ...colorSwatchRecent(options, recent, current)].map((o: ColorSwatchOption) => {
        const chosen = o.value === current;
        const ink = o.ink ?? colorSwatchInk(o.color) ?? colors.text;
        return (
          <Pressable
            key={ o.value }
            role="radio"
            accessibilityRole="radio"
            accessibilityLabel={ o.name }
            accessibilityState={ { checked: chosen } }
            aria-checked={ chosen }
            onPress={ () => { if (value === undefined) setOwn(o.value); onChange?.(o.value); } }
            style={ (state) => {
              const { focused } = state as typeof state & { focused?: boolean };
              return [
                { width: target, height: target, borderRadius: target / 2, alignItems: 'center', justifyContent: 'center' },
                byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
              ] as StyleProp<ViewStyle>;
            } }
          >
            { (state) => {
              const { hovered } = state as typeof state & { hovered?: boolean };
              const around = chosen ? colors.accent : hovered ? colors['border-strong'] : 'transparent';
              return (
                <>
                  <View style={ { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: target / 2, borderWidth: ring, borderColor: around } } />
                  <View style={ { width: dot, height: dot, borderRadius: dot / 2, borderWidth: edge, borderColor: colors['border-strong'], backgroundColor: o.color, alignItems: 'center', justifyContent: 'center' } }>
                    { chosen ? <Icon name="check" size={ tick } color={ ink } /> : null }
                  </View>
                </>
              );
            } }
          </Pressable>
        );
      }) }
    </View>
  );
}
