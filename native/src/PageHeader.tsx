import React from 'react';
import { Text as RNText, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { InText } from './Text';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type PageHeaderLevel = 1 | 2 | 3;
export type PageHeaderDescriptionSize = 'medium' | 'small';

export interface PageHeaderProps extends Omit<ViewProps, 'children' | 'style'> {
  /** The page's name: its one big heading. */
  title: React.ReactNode;
  /** A short line over the title, in small capitals: where the page sits ("Reports", "Settings"). */
  eyebrow?: React.ReactNode;
  /** A line or two under the title: what the page is for, or when it was last updated. */
  description?: React.ReactNode;
  /** The description's size: medium (the body role, 16; the default) or small (the caption role, 14 on 20), for a header over a dense page of small type. */
  descriptionSize?: PageHeaderDescriptionSize;
  /** Buttons at the right of the title (the page's main action); they wrap under it on a phone. */
  actions?: React.ReactNode;
  /** The title's heading level: 1 (the page's h1) if you leave it out; 2 or 3 for a header inside a page. */
  level?: PageHeaderLevel;
  /** Anything under the header's words: a toggle for the period, filters. */
  children?: React.ReactNode;
  /** React Native styles for the header, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

/** Words as the header draws them: in a Text of their own, so a Link or a Text inside takes their type. */
function Words({ style, children, ...rest }: { style: StyleProp<TextStyle>; children: React.ReactNode } & object) {
  return <InText.Provider value><RNText style={ style } { ...rest }>{ children }</RNText></InText.Provider>;
}

// PageHeader.scss: the words and the actions in a row that wraps, their feet in line, 24 apart (12 when the actions
// wrap under the words, which keep at least 320); the eyebrow 12/16 at 600 in the accent, capitals spaced 0.12em, 8
// over the title; the title in display type; the description in body type, muted, 8 under it; the actions 8 apart;
// anything else 16 under it all.
/**
 * The top of a page: an eyebrow line, the page's title in display type, a line on what it is, buttons at the right and
 * anything under it. One per page, and its title the page's heading (a phone's screen reader hears "heading"; levels
 * are the web's). The eyebrow and the description are read in order around it.
 */
export default function PageHeader({ title, eyebrow, description, descriptionSize = 'medium', actions, level = 1, children, style, ...restProps }: PageHeaderProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  // The level reaches the web (react-native-web passes aria-level on); React Native's own types have no levels.
  const heading = { role: 'heading', 'aria-level': level } as object;
  return (
    <View testID="nurvus-page-header" style={ style } { ...restProps }>
      <View style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', rowGap: 12, columnGap: 24 } }>
        <View style={ { flexGrow: 1, flexShrink: 1, flexBasis: 320, minWidth: 0 } }>
          { eyebrow ? (
            <Words style={ [face('sans', '600', fonts), { marginBottom: 8, color: colors.accent, fontSize: 12, lineHeight: 16, letterSpacing: 1.44, textTransform: 'uppercase' }] }>{ eyebrow }</Words>
          ) : null }
          <Words style={ [typeStyle('display', width, fonts), { color: colors.text }] } { ...heading }>{ title }</Words>
          { description ? (
            <Words style={ [typeStyle(descriptionSize === 'small' ? 'caption' : 'body', width, fonts), { marginTop: 8, color: colors['text-muted'] }] }>{ description }</Words>
          ) : null }
        </View>
        { actions ? <View style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>{ actions }</View> : null }
      </View>
      { children ? <View style={ { marginTop: 16 } }>{ children }</View> : null }
    </View>
  );
}
