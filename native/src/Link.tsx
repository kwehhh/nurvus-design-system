import React, { useContext, useState } from 'react';
import { Linking, Platform, StyleSheet, Text as RNText, useWindowDimensions, type GestureResponderEvent, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { mix } from './color';
import Icon from './Icon';
import type { IconName } from './shared/icons';
import { InText } from './Text';
import { InheritContext, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

/** accent: a link. danger: one that leads to something destructive or names what went wrong. */
export type LinkTone = 'accent' | 'danger';

export interface LinkProps extends Omit<RNTextProps, 'children' | 'style' | 'onPress' | 'disabled'> {
  /** accent (as given): the theme's link color. danger: its red, for a link to something destructive (Delete Account) or one inside an error. */
  tone?: LinkTone;
  /** Not available now. It keeps its place and its words, grey; it has no address, takes no focus and does nothing when pressed, and screen readers hear it as a link that is unavailable. */
  disabled?: boolean;
  /** An icon before the words, from the NURVUS set, at the words' own size. */
  icon?: IconName;
  /** Opens outside the app (on the web, in a new tab) and ends the words with the external mark. Say so in the words too ("opens in a new tab"). */
  external?: boolean;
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

// Link.scss: the tone's colour (the theme's accent, or its danger), underlined 2 under the words; hovered (and here
// pressed: a phone has no hover) the tone mixed 80% with the text; not available, the grey of every disabled control
// (text-subtle), no underline, no address and no press; an icon or the external mark at the words' size, 4 from them; a keyboard's focus the accent ring, 2 wide and 2 out, corners 2. In a sentence it
// takes the sentence's type; alone, body.
/**
 * A link in the theme's accent color. A press calls onPress, then, unless it called `event.preventDefault()`, opens
 * href: on a phone with Linking (the browser, mail, the phone), on the web as any link (react-native-web draws an
 * `<a href>`). Put it in a Text to sit in a sentence. Screen readers hear a link. `tone="danger"` draws it in the
 * theme's red; `disabled` greys it and takes its address away; `icon` leads it and `external` ends it with a mark.
 */
export default function Link({ children, href, onPress, style, tone = 'accent', disabled = false, icon, external = false, ...restProps }: LinkProps) {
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
  const ink = tone === 'danger' ? colors.danger : colors.accent;
  const color = disabled ? colors['text-subtle'] : lit ? mix(ink, colors.text, 0.8) : ink;
  // The marks are as big as the words: the size given here, else the type it draws in (inside a Text, whose size a
  // nested Text cannot read, the body's 16).
  const em = StyleSheet.flatten(style)?.fontSize ?? base.fontSize ?? inherited.text?.fontSize ?? 16;
  const marked = !!icon || external;
  // The web's hover and focus (react-native-web passes them to its <a>; React Native's Text has neither): a phone lights
  // it while a finger is on it.
  const lift = disabled ? {} : web
    ? { onMouseEnter: () => setLit(true), onMouseLeave: () => setLit(false), onFocus: () => setFocused(true), onBlur: () => setFocused(false) }
    : { onPressIn: () => setLit(true), onPressOut: () => setLit(false) };
  return (
    <InText.Provider value>
      <RNText
        accessibilityRole="link"
        { ...(web && href && !disabled ? { href, ...(external ? { hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } : null) } as object : null) }
        { ...(disabled ? { 'aria-disabled': true, accessibilityState: { disabled: true } } : null) }
        { ...lift as object }
        onPress={ disabled ? undefined : press }
        style={ [
          base,
          { color, textDecorationLine: disabled ? 'none' : 'underline', textDecorationColor: color },
          web ? { textUnderlineOffset: 2, cursor: disabled ? 'default' : 'pointer' } as TextStyle : null,
          web && marked ? { display: 'inline-flex', alignItems: 'center', gap: 4 } as unknown as TextStyle : null,
          byKeys(focused) && web ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2, borderRadius: 2 } as TextStyle : null,
          style,
        ] }
        { ...restProps }
      >
        { icon ? <Icon name={ icon } size={ em } color={ color } style={ web ? undefined : { marginRight: 4 } } /> : null }
        { children }
        { external ? <Icon name="external-link" size={ em } color={ color } style={ web ? undefined : { marginLeft: 4 } } /> : null }
      </RNText>
    </InText.Provider>
  );
}
