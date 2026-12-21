import React, { useContext, useState } from 'react';
import { Linking, Platform, Text as RNText, useWindowDimensions, type GestureResponderEvent, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { mix } from './color';
import { InText } from './Text';
import { InheritContext, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export interface LinkProps extends Omit<RNTextProps, 'children' | 'style' | 'onPress'> {
  /** Content to render. */
  children?: React.ReactNode;
  /** Where it goes: a page, another site, `mailto:` or `tel:`. */
  href?: string;
  /**
   * Called on a press, before the link opens. Call `event.preventDefault()` in it to go there yourself (an app's own
   * screen: Expo Router's `router.push(href)`), as a web app's router does with the click.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<TextStyle>;
}

// Link.scss: the theme's accent, underlined 2 under the words; hovered (and here pressed: a phone has no hover) the
// accent mixed 80% with the text; a keyboard's focus the accent ring, 2 wide and 2 out, corners 2. In a sentence it
// takes the sentence's type; alone, body.
/**
 * A link in the theme's accent color. A press calls onPress, then, unless it called `event.preventDefault()`, opens
 * href: on a phone with Linking (the browser, mail, the phone), on the web as any link (react-native-web draws an
 * `<a href>`). Put it in a Text to sit in a sentence. Screen readers hear a link.
 */
export default function Link({ children, href, onPress, style, ...restProps }: LinkProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const inherited = useContext(InheritContext);
  const nested = useContext(InText);
  const [lit, setLit] = useState(false);
  const [focused, setFocused] = useState(false);
  const web = Platform.OS === 'web';

  const press = (event: GestureResponderEvent) => {
    onPress?.(event);
    // The web follows its <a href> itself (unless onPress stopped it); a phone opens it here.
    if (web || !href || event.isDefaultPrevented?.()) return;
    Linking.openURL(href).catch(() => {
      // eslint-disable-next-line no-console
      console.warn(`[@nurvus/native] Link: nothing opens "${href}". For a screen in the app, go there in onPress and call event.preventDefault().`);
    });
  };
  const base: TextStyle = nested ? {} : (inherited.text ?? typeStyle('body', width, fonts));
  // The web's hover and focus (react-native-web passes them to its <a>; React Native's Text has neither): a phone lights
  // it while a finger is on it.
  const lift = web
    ? { onMouseEnter: () => setLit(true), onMouseLeave: () => setLit(false), onFocus: () => setFocused(true), onBlur: () => setFocused(false) }
    : { onPressIn: () => setLit(true), onPressOut: () => setLit(false) };
  return (
    <InText.Provider value>
      <RNText
        accessibilityRole="link"
        { ...(web && href ? { href } as object : null) }
        { ...lift as object }
        onPress={ press }
        style={ [
          base,
          { color: lit ? mix(colors.accent, colors.text, 0.8) : colors.accent, textDecorationLine: 'underline', textDecorationColor: lit ? mix(colors.accent, colors.text, 0.8) : colors.accent },
          web ? { textUnderlineOffset: 2, cursor: 'pointer' } as TextStyle : null,
          focused && web ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, borderRadius: 2 } as TextStyle : null,
          style,
        ] }
        { ...restProps }
      >
        { children }
      </RNText>
    </InText.Provider>
  );
}
