import React, { useState } from 'react';
import { Pressable, Text as RNText, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';

export type SegmentedControlSize = 'small' | 'medium';
export type SegmentedControlVariant = 'track' | 'pills';

/** One choice: its value, its words and whether it can be chosen now. */
export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<ViewProps, 'children'> {
  /** The choices, in order: two to five short words ("Day", "Week", "Month"). */
  options: SegmentedControlOption[];
  /** What is being chosen, read with the group ("Group by"). */
  label: string;
  /** The chosen value. Leave it out to let the control keep its own (from `defaultValue`). */
  value?: string;
  /** The first choice when the control keeps its own. The first option's if you leave it out. */
  defaultValue?: string;
  /** Called with a choice's value when it is pressed. */
  onChange?: (value: string) => void;
  /** small (each choice 24px tall) or medium (32px; the default). */
  size?: SegmentedControlSize;
  /**
   * track (the default): the choices in one rounded track, the chosen one raised. pills: each choice its own pill, the
   * chosen one filled with the accent (a page's period or filter row).
   */
  variant?: SegmentedControlVariant;
  /** React Native styles for the group, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// SegmentedControl.scss: the track on the page colour, a hairline in border, 3 inside, its choices 2 apart, its corners
// half its height on one line (20; 16 small); a choice 32 tall (24 small), 12 in (8 small), round, its words the
// caption's size on a 20 line at 600, muted; hovered the text colour on surface-hover; chosen the text colour on the
// card (surface) with a ring in border-strong inside its edge; disabled at 45%. Pills: no track, 8 apart, each its own
// pill on the card with a hairline in border; hovered its edge in the accent; chosen accent-fill, edged in accent, its
// words on-accent. A keyboard's focus (the web) is the accent ring, 2 out. To a finger each choice reaches 44 tall.
const HEIGHT = { small: 24, medium: 32 } as const;
const PAD_X = { small: 8, medium: 12 } as const;
const TRACK_RADIUS = { small: 16, medium: 20 } as const;
const FINGER = 44;

/** A ring inside a choice's edge (the web's inset box-shadow): a view of its own, so the choice keeps its size. */
function Ring({ color }: { color: string }) {
  return <View style={ { pointerEvents: 'none', position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: 1, borderColor: color, borderRadius: 999 } } />;
}

/**
 * One choice from a few, side by side in a track: the chosen one raised, with a ring and the text colour, and selected
 * to a screen reader. The choices are buttons in a group named by `label`. It changes what is shown, at once: for a
 * choice that is saved or sent, use radio buttons in a form. `variant="pills"` sets each choice apart as its own pill,
 * the chosen one filled with the accent.
 */
export default function SegmentedControl({
  options = [],
  label,
  value,
  defaultValue,
  onChange,
  size = 'medium',
  variant = 'track',
  style,
  ...restProps
}: SegmentedControlProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const current = value === undefined ? own : value;
  const pills = variant === 'pills';
  const h = HEIGHT[size];
  const reach = touch() ? Math.max(0, (FINGER - h) / 2) : 0;
  const words: TextStyle = { ...typeStyle('caption', width, fonts), ...face('sans', '600', fonts), lineHeight: 20 };

  return (
    <View
      role="group"
      aria-label={ label }
      style={ [
        { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'flex-start', maxWidth: '100%' },
        pills
          ? { gap: 8 }
          : { gap: 2, padding: 3, borderWidth: 1, borderColor: colors.border, borderRadius: TRACK_RADIUS[size], backgroundColor: colors.bg },
        style,
      ] }
      { ...restProps }
    >
      { options.map((o) => {
        const chosen = o.value === current;
        return (
          <Pressable
            key={ o.value }
            accessibilityRole="button"
            accessibilityState={ { selected: chosen, disabled: !!o.disabled } }
            // The web's aria-pressed (react-native-web passes it on); a phone says "selected".
            { ...({ 'aria-pressed': chosen } as object) }
            disabled={ o.disabled }
            hitSlop={ reach ? { top: reach, bottom: reach } : undefined }
            onPress={ () => { if (value === undefined) setOwn(o.value); onChange?.(o.value); } }
            style={ (state) => {
              const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
              const lit = hovered && !o.disabled;
              const fill = pills
                ? (chosen ? colors['accent-fill'] : colors.surface)
                : (chosen ? colors.surface : lit ? colors['surface-hover'] : 'transparent');
              return [
                { minHeight: h, paddingHorizontal: PAD_X[size], borderRadius: 999, justifyContent: 'center', alignItems: 'center', backgroundColor: fill, opacity: o.disabled ? 0.45 : 1 },
                pills ? { borderWidth: 1, borderColor: chosen || lit ? colors.accent : colors.border } : null,
                focused ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
              ] as StyleProp<ViewStyle>;
            } }
          >
            { (state) => {
              const { hovered } = state as typeof state & { hovered?: boolean };
              const lit = hovered && !o.disabled;
              const ink = pills && chosen ? colors['on-accent'] : chosen || lit ? colors.text : colors['text-muted'];
              return (
                <>
                  { !pills && chosen ? <Ring color={ colors['border-strong'] } /> : null }
                  { typeof o.label === 'string' || typeof o.label === 'number'
                    ? <RNText numberOfLines={ 1 } style={ [words, { color: ink }] }>{ o.label }</RNText>
                    : o.label }
                </>
              );
            } }
          </Pressable>
        );
      }) }
    </View>
  );
}
