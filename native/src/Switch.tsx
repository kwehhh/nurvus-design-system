import { useState } from 'react';
import { Platform, Switch as RNSwitch, Text as RNText, View, type StyleProp, type SwitchProps as RNSwitchProps, type ViewStyle } from 'react-native';
import { typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export interface SwitchProps extends Omit<RNSwitchProps, 'value' | 'onValueChange' | 'onChange' | 'style' | 'trackColor' | 'thumbColor' | 'ios_backgroundColor'> {
  /** What it switches: "Available for runs". Drawn before the switch, and its name to a screen reader. */
  label: string;
  /** The switch alone, no words drawn: for a row that already says what it switches. The label is still its name to a screen reader. */
  hideLabel?: boolean;
  /** A quieter line under the label. Screen readers hear it once, as the description. */
  hint?: string;
  /** On or off, when you hold the value (pair with onChange). */
  checked?: boolean;
  /** Called with the new value. */
  onChange?: (checked: boolean) => void;
  /** Not available now: it keeps its place, at half strength, and does nothing when pressed. */
  disabled?: boolean;
  /** React Native styles for the row (the switch alone with hideLabel), after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

/**
 * The one on and off control, for something that takes effect at once (a
 * Checkbox is for a yes or no sent with a form). It is the device's own
 * switch (an iPhone's, Android's, the browser's through react-native-web) in
 * the theme's colours: off, the track is the strong border (3:1 on the page
 * and a card); on, the accent's fill, with the thumb in the colour made for
 * words on it. With a label it is a row: the words (body, 16/24) take the
 * width and the switch sits at the end, 8 above and below. Only the switch
 * presses. The web's Switch is drawn (a 36 by 20 track, shared/switchMetrics.json)
 * and built as its Checkbox is; a phone keeps the device's own switch, the one
 * its people already know, with the same props.
 */
export default function Switch({ label, hideLabel = false, hint, checked, onChange, disabled, style, ...restProps }: SwitchProps) {
  const { colors, mode } = useNurvusTheme();
  const fonts = useNurvusFonts();
  // Held here when the caller doesn't hold it, as Checkbox.
  const [own, setOwn] = useState(false);
  const on = checked ?? own;
  // Off, the thumb must show on the strong border: the page colour in a light theme; in a dark one the text colour (the
  // page's own dark reads as a hole in the track). On, the colour for words on the accent's fill.
  const thumbOff = mode === 'dark' ? colors.text : colors.bg;
  const thumbOn = colors['on-accent'];
  const control = (
    <RNSwitch
      testID="nurvus-switch"
      value={ on }
      disabled={ disabled }
      onValueChange={ (next) => {
        if (checked === undefined) setOwn(next);
        onChange?.(next);
      } }
      accessibilityLabel={ label }
      { ...(hint ? { accessibilityHint: hint } : null) }
      trackColor={ { false: colors['border-strong'], true: colors['accent-fill'] } }
      ios_backgroundColor={ colors['border-strong'] }
      // A phone draws one thumb, in the colour for where it is. react-native-web reads thumbColor only while off, and
      // on it its own activeThumbColor (not in React Native's types; a phone has no such prop, so it is not sent there).
      thumbColor={ Platform.OS === 'web' || !on ? thumbOff : thumbOn }
      { ...(Platform.OS === 'web' ? { activeThumbColor: thumbOn, activeTrackColor: colors['accent-fill'] } as object : null) }
      style={ hideLabel ? style : undefined }
      { ...restProps }
    />
  );
  if (hideLabel) return control;
  return (
    <View style={ [{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8, opacity: disabled ? 0.5 : 1 }, style] }>
      <View style={ { flex: 1, gap: 4 } }>
        { /* Not read again by a screen reader: the switch carries the label as its name and the hint as its description. */ }
        <RNText aria-hidden style={ [typeStyle('body', 0, fonts), { color: colors.text }] }>{ label }</RNText>
        { hint ? <RNText aria-hidden style={ [typeStyle('hint', 0, fonts), { color: colors['text-muted'] }] }>{ hint }</RNText> : null }
      </View>
      { control }
    </View>
  );
}
