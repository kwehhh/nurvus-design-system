import React, { useState } from 'react';
import { Text as RNText, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Icon, { type IconName } from './Icon';
import { byKeys } from './byKeys';
import { seeThrough } from './color';
import metrics from './shared/textFieldMetrics.json';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';

export type TextFieldSize = 'small' | 'medium' | 'large';
/** 'round': corners of half the height and a round button inside, as Button's round shape. */
export type TextFieldShape = 'default' | 'round';

/** 'quiet': no box until it is pointed at or typed in (a note's title, a checklist's rows). */
export type TextFieldVariant = 'default' | 'quiet';

export interface TextFieldAction {
  /** The icon on the button. */
  icon: IconName;
  /** What it does, for screen readers and the tooltip ("Clear the search"). */
  label: string;
  /** Called on a click. */
  onClick: () => void;
}

export interface TextFieldLabelAction {
  /** Its words ("Forgot password?"). */
  label: string;
  /** Called on a press. */
  onClick: () => void;
}

/** What kind of words: a password gets Show and Hide; email, tel, number, url and search bring their keyboard. */
export type TextFieldType = 'text' | 'password' | 'email' | 'tel' | 'number' | 'url' | 'search';

export interface TextFieldProps extends Omit<TextInputProps, 'style' | 'editable' | 'multiline' | 'secureTextEntry' | 'readOnly'> {
  /** The field's name, shown above it and tied to it, so screen readers say it too. */
  label: string;
  /**
   * A small text button at the end of the label's line, for the one thing a person may need instead of filling the
   * field ("Forgot password?" beside Password). On the label's line, so it is found where the field is named and the
   * field's own row keeps its width. Not drawn with `hideLabel`: there is no line for it.
   */
  labelAction?: TextFieldLabelAction;
  /** Keep the label for screen readers only: a search box whose icon and placeholder already say what it is. */
  hideLabel?: boolean;
  /** One line of help under the field. Hidden while an error shows. */
  hint?: string;
  /** What is wrong, under the field in the danger color with an icon. Marks the field invalid. */
  error?: string;
  /** An icon at the start of the field, in the muted color: search, mail, map-pin. */
  icon?: IconName;
  /** Height: 32, 40 or 48. Match the button beside it (Button: "Fields match the button beside them"). */
  size?: TextFieldSize;
  /**
   * `round`: corners of half its height (16, 20, 24) and a round button inside it, its sides half its height too (16,
   * 20, 24): as Button's round shape, for an app whose look is round (a search box beside round buttons). One line only:
   * a multiline field keeps its corners and sides. Sizes: metrics.json.
   */
  shape?: TextFieldShape;
  /**
   * `quiet`: no box until it is pointed at (on a phone, with none: tapped) or typed in, then the field's edge and its focus ring, as always: for words
   * that are the page's own, edited where they are read (a note's title, a checklist's rows). The words sit where they
   * would in a box, so nothing moves when it shows. An error always shows its box.
   */
  variant?: TextFieldVariant;
  /** Several lines, 96px tall to start. */
  multiline?: boolean;
  /** A button inside the end of the field that acts on it: clear it, look up an address. A password field gets Show and Hide on its own. */
  action?: TextFieldAction;
  /**
   * Something of the app's inside the box at its end, after the words and before `action`: a unit ("mi"), a count, a
   * send button in a message box. In a field of several lines it sits at the foot, where the last line ends. The field
   * does not name it: give a control in it its own name.
   */
  trailing?: React.ReactNode;
  /** A value to read and copy, not to change: a link to send, an id. The box takes the surface fill; the text keeps its full color and can be selected (a disabled field's is dimmed and can't). */
  readOnly?: boolean;
  /** Shown but not usable: dimmed, and it can't take focus. */
  disabled?: boolean;
  /** What kind of words: a password gets Show and Hide; email, tel, number, url and search bring their keyboard. */
  type?: TextFieldType;
  /** React Native styles, on the wrapper (to size the field in a row: `{ flex: 1 }`). */
  style?: StyleProp<ViewStyle>;
}

// TextField.scss and metrics.json (copied, never retyped): the label 14/20 at 500; the box 4 under it at the size's
// height, 1px control edge (border-strong), the size's corners and sides (both half the height when round, one line
// only), the page colour (surface when read only), the icon 16 muted, 8 between its parts; the words at the size's type,
// 16 on a touch screen (iPhone zooms in on smaller). Focused: an accent edge with a second pixel inside it (danger when invalid);
// that ring is the input's own focus only, so with a keyboard on the button inside, the button alone is ringed (one ring, as the web's). The
// button inside the end: square, 8 short of the height, as far in from the end as from the top, 6 corners (round when
// the field is), muted, hovered 8% text, pressed 14%, the icon in the text colour for both; on a touch screen it reaches
// 44. Under it, 4 down: the hint 12/16 muted, or the error in danger with its icon. Disabled: the box at half strength.
// Several lines: at least 96 tall, 8 above and below, the words at 1.5 lines.
const KEYBOARD: Partial<Record<TextFieldType, Pick<TextInputProps, 'keyboardType' | 'autoCapitalize' | 'autoCorrect' | 'inputMode'>>> = {
  email: { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false, inputMode: 'email' },
  tel: { keyboardType: 'phone-pad', inputMode: 'tel' },
  number: { keyboardType: 'numeric', inputMode: 'numeric' },
  url: { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false, inputMode: 'url' },
  search: { inputMode: 'search' },
  password: { autoCapitalize: 'none', autoCorrect: false },
};

/**
 * A text box with its label, a hint, and an error when there is one. The label
 * is the field's name and the hint or error its hint, so a screen reader says
 * all three with it (the words under it stay readable too, as on the web). Any other prop (value, onChangeText, placeholder, autoComplete)
 * goes on the TextInput; style goes on the wrapper, so a field sizes like any
 * other box in a row.
 */
export default function TextField({
  label,
  hideLabel = false,
  hint,
  error,
  icon,
  size = 'medium',
  shape = 'default',
  variant = 'default',
  multiline = false,
  action,
  labelAction,
  trailing,
  readOnly,
  disabled,
  type = 'text',
  style,
  onFocus,
  onBlur,
  ...restProps
}: TextFieldProps) {
  const { colors, look, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const [focused, setFocused] = useState(false);
  // Quiet's edge under a pointer (a tablet's, or the web's through react-native-web); a phone's finger never hovers.
  const [hovered, setHovered] = useState(false);
  const quiet = variant === 'quiet' && !error;
  const [revealed, setRevealed] = useState(false);
  const m = metrics.sizes[size];
  const finger = touch();
  const fontSize = finger ? metrics.touchFontSize : m.fontSize;
  const round = shape === 'round' && !multiline;
  const radius = round ? m.radiusRound : corner(m.radius, look);
  // Round: its sides half its height too (metrics.json paddingXRound), as a round Button's and TextField.scss's.
  const sides = round ? m.paddingXRound : m.paddingX;
  const password = type === 'password';
  const end: TextFieldAction | null = action ?? (password ? {
    icon: revealed ? 'eye-off' : 'eye',
    label: revealed ? 'Hide password' : 'Show password',
    onClick: () => setRevealed((r) => !r),
  } : null);
  // A bevelled theme (look.bevel), as TextField.scss: the field sunk inside its edge; focused, the accent ring in its place.
  const sunk = !!look.bevel && !focused;
  // Under a pointer the edge darkens to the muted text colour, as TextField.scss; an error, focus and disabled keep
  // their own edge, and a touch screen has no hover. Quiet has no edge at rest and takes the plain one under a pointer.
  const edge = error ? colors.danger : focused ? colors.accent : quiet ? (hovered && !disabled && !finger ? colors['border-strong'] : 'transparent') : hovered && !disabled && !finger ? colors['text-muted'] : colors['border-strong'];
  const hover = { onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false) } as object;
  const ring = error ? colors.danger : colors.accent;
  const words: TextStyle = { ...face('sans', '400', fonts), fontSize, lineHeight: multiline ? fontSize * 1.5 : m.lineHeight, color: colors.text };
  const note = typeStyle('hint', 0, fonts);

  return (
    <View style={ [{ flexDirection: 'column', gap: 4, minWidth: 0, alignSelf: 'stretch' }, style] }>
      { hideLabel ? null : labelAction ? (
        // The label and, at the line's end, its text button: the accent at 14/20, underlined under a pointer, 44 to a finger.
        <View testID="nurvus-textfield-label-row" style={ { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 } }>
          <RNText importantForAccessibility="no" accessibilityElementsHidden style={ [face('sans', '500', fonts), { fontSize: 14, lineHeight: 20, color: colors.text, flexShrink: 1 }] }>{ label }</RNText>
          <Pressable
            testID="nurvus-textfield-label-action"
            accessibilityRole="button"
            onPress={ labelAction.onClick }
            hitSlop={ finger ? { top: 12, bottom: 12, left: 8, right: 8 } : undefined }
            style={ (state) => {
              const { focused: keyed } = state as typeof state & { focused?: boolean };
              return [{ flexShrink: 0, borderRadius: corner(2, look) }, byKeys(keyed) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null] as StyleProp<ViewStyle>;
            } }
          >
            { (state) => {
              const { pressed, hovered: over } = state as typeof state & { hovered?: boolean };
              return <RNText style={ [face('sans', '500', fonts), { fontSize: 14, lineHeight: 20, color: colors.accent }, pressed || over ? { textDecorationLine: 'underline' } : null] }>{ labelAction.label }</RNText>;
            } }
          </Pressable>
        </View>
      ) : (
        <RNText importantForAccessibility="no" accessibilityElementsHidden style={ [face('sans', '500', fonts), { fontSize: 14, lineHeight: 20, color: colors.text }] }>{ label }</RNText>
      ) }
      <View
        { ...hover }
        style={ [
          { flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center', gap: 8, paddingHorizontal: sides, borderWidth: 1, borderColor: edge, borderRadius: radius, backgroundColor: quiet ? 'transparent' : readOnly ? colors.surface : colors.bg, opacity: disabled ? 0.5 : 1 },
          sunk && bevelShadows ? { boxShadow: bevelShadows.field } : null,
          multiline ? { minHeight: 96, paddingVertical: 8 } : { height: m.height },
        ] }
      >
        { /* The focus ring's second pixel, inside the edge, so nothing moves. */ }
        { focused ? <View style={ { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 1, borderColor: ring, borderRadius: Math.max(0, radius - 1) } } /> : null }
        { icon ? <View style={ multiline ? { marginTop: 2 } : null }><Icon name={ icon } size={ 16 } color={ colors['text-muted'] } /></View> : null }
        <TextInput
          accessibilityLabel={ label }
          { ...(error || hint ? { accessibilityHint: error ?? hint } : null) }
          aria-invalid={ error ? true : undefined }
          { ...KEYBOARD[type] }
          editable={ !disabled }
          readOnly={ readOnly }
          multiline={ multiline }
          secureTextEntry={ password && !revealed }
          placeholderTextColor={ colors['text-muted'] }
          textAlignVertical={ multiline ? 'top' : 'center' }
          onFocus={ (e) => { setFocused(true); onFocus?.(e); } }
          onBlur={ (e) => { setFocused(false); onBlur?.(e); } }
          style={ [words, { flex: 1, minWidth: 0, margin: 0, padding: 0, borderWidth: 0, ...({ outlineStyle: 'none' } as unknown as TextStyle) }, multiline ? { minHeight: 76 } : { height: '100%' }] }
          { ...restProps }
        />
        { trailing ? (
          // The app's own, at the box's end: in its middle on one line, at its foot under several.
          <View testID="nurvus-textfield-trailing" style={ [{ flexShrink: 0, flexDirection: 'row', alignItems: 'center' }, multiline ? { alignSelf: 'flex-end' } : null] }>{ trailing }</View>
        ) : null }
        { end ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ end.label }
            disabled={ disabled }
            onPress={ end.onClick }
            hitSlop={ finger ? Math.max(0, (44 - m.action) / 2) : undefined }
            style={ (state) => {
              const { pressed, hovered, focused: keyed } = state as typeof state & { hovered?: boolean; focused?: boolean };
              return [
                { width: m.action, height: m.action, alignItems: 'center', justifyContent: 'center', borderRadius: round ? m.action / 2 : metrics.actionRadius, marginRight: -(sides - (m.height - m.action) / 2) },
                // TextField.scss: the text's wash, 8% hovered, 14% pressed, as a ghost Button's, so the
                // password's eye shows it is pressed in every theme, dark ones too. Disabled, the Pressable takes no
                // press; it takes no wash either.
                !disabled && pressed ? { backgroundColor: seeThrough(colors.text, 0.14) } : !disabled && hovered ? { backgroundColor: seeThrough(colors.text, 0.08) } : null,
                keyed ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 0 } as ViewStyle : null,
              ] as StyleProp<ViewStyle>;
            } }
          >
            { (state) => {
              const { pressed, hovered } = state as typeof state & { hovered?: boolean };
              return <Icon name={ end.icon } size={ 16 } color={ !disabled && (pressed || hovered) ? colors.text : colors['text-muted'] } />;
            } }
          </Pressable>
        ) : null }
      </View>
      { error ? (
        <View style={ { flexDirection: 'row', alignItems: 'flex-start', gap: 4 } }>
          <View style={ { height: note.lineHeight, justifyContent: 'center' } }><Icon name="alert-circle" size={ 16 } color={ colors.danger } /></View>
          <RNText style={ [note, { color: colors.danger, flexShrink: 1 }] }>{ error }</RNText>
        </View>
      ) : hint ? (
        <RNText style={ [note, { color: colors['text-muted'] }] }>{ hint }</RNText>
      ) : null }
    </View>
  );
}
