import React, { useContext } from 'react';
import { StyleSheet, Text as RNText, useWindowDimensions, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { InheritContext, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type TextVariant = 'display' | 'title' | 'body' | 'caption' | 'mono' | 'hint' | 'eyebrow';
export type TextTone = 'default' | 'muted' | 'subtle';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export interface TextProps extends RNTextProps {
  /**
   * Type role: display (the one big headline), title (section headings),
   * body (running text), caption (labels and notes), mono (values and code).
   * Two small ones, for words that sit against what they are about: hint
   * (13 on 18, help under a field) and eyebrow (12 on 16, semibold capitals,
   * a group's name over its things).
   */
  variant?: TextVariant;
  /** Text color from the theme: default (text), muted or subtle. */
  tone?: TextTone;
  /** Font weight, overriding the role's own: regular 400, medium 500, semibold 600, bold 700. */
  weight?: TextWeight;
  /** The text. */
  children?: React.ReactNode;
  /** React Native styles, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<TextStyle>;
}

const TONE = { default: 'text', muted: 'text-muted', subtle: 'text-subtle' } as const;
const WEIGHT = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;
/** Inside a NURVUS Text: what it leaves out, the words around it already give (React Native's nested text). Link reads it too. */
export const InText = React.createContext(false);
/** The size of the words of the NURVUS Text a part sits in, for what the web sizes in em (a Kbd's caps). None outside one. */
export const TextSize = React.createContext<number | null>(null);

/**
 * Text in one of the type roles (display, title, body, caption, mono, and the small hint and eyebrow), from NURVUS's type scale, in the theme's text
 * colours. Without a `variant` it takes the type around it (a Button's label, the Text it sits in), else body. A
 * heading says so to screen readers with `role="heading"`, as `as="h2"` does on the web (a phone's have no heading levels).
 */
export default function Text({ variant, tone, weight, children, style, ...restProps }: TextProps) {
  const { colors } = useNurvusTheme();
  const inherited = useContext(InheritContext);
  const nested = useContext(InText);
  const fonts = useNurvusFonts();
  const around = useContext(TextSize);
  const { width } = useWindowDimensions();

  const base: TextStyle = nested ? {} : { ...(inherited.text ?? typeStyle('body', width, fonts)), color: inherited.color ?? colors.text };
  const own: TextStyle = {
    ...(variant ? typeStyle(variant, width, fonts) : null),
    ...(tone ? { color: colors[TONE[tone]] } : null),
    // Its own weight in the role's face (mono's, or sans): a face with a family per weight changes family.
    ...(weight ? face(variant === 'mono' ? 'mono' : 'sans', WEIGHT[weight], fonts) : null),
  };
  const size = StyleSheet.flatten([base, own, style] as StyleProp<TextStyle>)?.fontSize ?? around;
  return (
    <InText.Provider value>
      <TextSize.Provider value={ size ?? null }>
        <RNText style={ [base, own, style] } { ...restProps }>{ children }</RNText>
      </TextSize.Provider>
    </InText.Provider>
  );
}
