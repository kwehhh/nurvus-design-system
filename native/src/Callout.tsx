import React, { useEffect } from 'react';
import { AccessibilityInfo, Platform, Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Icon from './Icon';
import { InText } from './Text';
import { mix, seeThrough } from './color';
import { CALLOUT_ICON, type CalloutTone } from './shared/calloutTones';
import { corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import { byKeys } from './byKeys';

export { CALLOUT_ICON };
export type { CalloutTone };

export interface CalloutProps extends Omit<ViewProps, 'children'> {
  /** What kind of news: info (a hint, a notice), success (it worked), warning (it may not work) or danger (it failed). Sets the color, the icon and how it is announced. */
  tone?: CalloutTone;
  /** A short first line in bold: "Payment failed". Leave it out when one sentence says it all. */
  title?: React.ReactNode;
  /** What happened, and what to do about it: one or two sentences. May hold a Link. */
  children?: React.ReactNode;
  /** The way forward, under the words: usually one Button ("Try Again", "Update Card"). */
  action?: React.ReactNode;
  /** Shows a close button that calls this. Hide the callout in it. */
  onDismiss?: () => void;
  /** The close button's name for screen readers. */
  dismissLabel?: string;
  /** React Native styles for the box, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Callout.scss: the tone tints the box's fill (the theme's own <tone>-wash, worked out per theme) and draws its edge (the
// theme's <tone>-edge where it has one, else the tone itself, solid) and its icon (20, 1 down on the 22 first line); the words stay the theme's text, 14/22; 12 / 16 inside, 12 corners, icon to words
// 12, title (600) to words 4, words to the action 12. The close button: 28 square, pulled 3 up and down and 8 into the
// right edge, 8 corners, text-muted; hovered the text's 8% wash and the text colour, pressed 14%; 44 to a finger here.
// Its cross is 13.33 on the web: an icon is 1em, and a <button> takes the browser's own 13.33px type, not the callout's.
const TONE_ROLE = { info: 'info', success: 'success', warning: 'warning', danger: 'danger' } as const;
const DISMISS = 28;
const CROSS = 40 / 3;

/** The words of a node, when they are plain (strings and numbers, in arrays or fragments): what a phone says aloud. */
const wordsOf = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(wordsOf).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return wordsOf(node.props.children);
  return '';
};

/**
 * A message in the flow of the screen, about the screen: a failure to fix, a warning, a result, a hint. The tone
 * tints its box and draws its edge, its icon leads, and the words stay the theme's text color. Danger is
 * announced at once (an alert); the other tones politely (a status). For news that comes and goes on its own, use a
 * toast.
 */
export default function Callout({
  tone = 'info',
  title,
  children,
  action,
  onDismiss,
  dismissLabel = 'Dismiss',
  style,
  ...restProps
}: CalloutProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const ink = colors[TONE_ROLE[tone]];
  // As the web's --callout-wash and --callout-edge: every theme carries each tone's wash; an edge of a tone's own
  // (success, warning) where the theme has one, else the tone.
  const all = colors as Record<string, string | undefined>;
  const wash = all[`${tone}-wash`] ?? mix(ink, colors.bg, 0.1);
  const edge = all[`${tone}-edge`] ?? ink;
  const words: TextStyle = { ...face('sans', '400', fonts), fontSize: 14, lineHeight: 22, color: colors.text };
  const finger = touch();

  // iOS has no live regions: say it once when it shows, as the web's status or alert does (Android and the web hear
  // the live region).
  const said = `${wordsOf(title)}${title && children ? '. ' : ''}${wordsOf(children)}`;
  useEffect(() => {
    if (Platform.OS === 'ios' && said) AccessibilityInfo.announceForAccessibility(said);
  }, [said]);

  return (
    <View
      role={ tone === 'danger' ? 'alert' : 'status' }
      accessibilityLiveRegion={ tone === 'danger' ? 'assertive' : 'polite' }
      style={ [
        { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: edge, borderRadius: corner(12, look), backgroundColor: wash, alignSelf: 'stretch' },
        style,
      ] }
      { ...restProps }
    >
      <View style={ { marginTop: 1 } }><Icon name={ CALLOUT_ICON[tone] } size={ 20 } color={ ink } /></View>
      <View style={ { flex: 1, minWidth: 0 } }>
        <InText.Provider value>
          { title ? <RNText style={ [words, face('sans', '600', fonts), { marginBottom: 4 }] }>{ title }</RNText> : null }
          { children !== undefined && children !== null && children !== false ? <RNText style={ words }>{ children }</RNText> : null }
        </InText.Provider>
        { action ? <View style={ { marginTop: 12, alignItems: 'flex-start' } }>{ action }</View> : null }
      </View>
      { onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ dismissLabel }
          onPress={ onDismiss }
          hitSlop={ finger ? (44 - DISMISS) / 2 : undefined }
          style={ (state) => {
            const { pressed, hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
            return [
              { width: DISMISS, height: DISMISS, marginTop: -3, marginBottom: -3, marginRight: -8, alignItems: 'center', justifyContent: 'center', borderRadius: corner(8, look) },
              pressed ? { backgroundColor: seeThrough(colors.text, 0.14) } : hovered ? { backgroundColor: seeThrough(colors.text, 0.08) } : null,
              byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
            ] as StyleProp<ViewStyle>;
          } }
        >
          { (state) => {
            const { pressed, hovered } = state as typeof state & { hovered?: boolean };
            return <Icon name="close" size={ CROSS } color={ pressed || hovered ? colors.text : colors['text-muted'] } />;
          } }
        </Pressable>
      ) : null }
    </View>
  );
}
