import React from 'react';
import { Text as RNText, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { BEVEL_FRAME, TitleBarFill, TitleBarInk } from './Bevel';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type PanelPadding = 'none' | 'small' | 'medium';
export type PanelTitleLevel = 2 | 3 | 4 | 5 | 6;
export type PanelVariant = 'default' | 'outline';

export interface PanelProps extends Omit<ViewProps, 'children'> {
  /** Heading at the top of the panel. */
  title?: React.ReactNode;
  /** A line under the title, in muted caption type: what the panel shows, or its period ("Last 30 days"). */
  subtitle?: React.ReactNode;
  /** Controls at the right of the title (a toggle, a link, a small button); they wrap under it when there's no room. */
  actions?: React.ReactNode;
  /** The title's heading level, so the page's headings go in order (an h2 page section, an h4 inside one): 3 if you leave it out. */
  titleLevel?: PanelTitleLevel;
  /** Footer line under a hairline, in caption type. */
  caption?: React.ReactNode;
  /** Inner spacing: none (e.g. a full-bleed image), small (12px) or medium (16px). */
  padding?: PanelPadding;
  /** Fill: default (the theme's surface: grey on a white page in a light theme) or outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`, as Button's outline), for panels on a tinted page or panels that hold grey parts, so nothing sits grey on grey. A bevelled theme keeps its window face. */
  variant?: PanelVariant;
  /** The panel's content. */
  children?: React.ReactNode;
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Panel.scss: the surface (outline: raised, but a bevelled theme keeps its face), a 1px edge, 12 corners; the body 16 in (12 small, 0 none); the title in the title role, 8
// above what follows; with a subtitle or actions, a header row (title and subtitle at the left, 2 apart; actions at the
// right, 8 apart, wrapping under it: 8 down, 12 across), 12 above what follows; the caption 12 / 16 in, under a hairline,
// in muted caption type.
const PADDING: Record<PanelPadding, number> = { none: 0, small: 12, medium: 16 };

/**
 * A card: the theme's surface (or white, with variant="outline"), a hairline
 * border and 12px corners, with an optional title and a caption footer. Use it to group related content. A
 * subtitle under the title and actions beside it make a header row; titleLevel
 * sets its heading (a phone's screen reader hears "heading"; levels are the web's).
 */
export default function Panel({ title, subtitle, actions, titleLevel = 3, caption, padding = 'medium', variant = 'default', children, style, ...restProps }: PanelProps) {
  const { colors, look, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const small = typeStyle('caption', width, fonts);
  // A theme with title bars (look.titleBar), as Panel.scss: the title row is the window's bar, across the top inside the
  // frame (its padding less the bevel's), its words in the ui font at caption size.
  const bar = look.titleBar;
  const reach = bar ? PADDING[padding] - (look.bevel ? BEVEL_FRAME : 0) : 0;
  const barRow = bar ? { marginTop: -reach, marginHorizontal: -reach, paddingVertical: 2, paddingHorizontal: 4 } : null;
  const barWords = bar ? [small, face('ui', '600', fonts), { color: bar.text }] : null;
  // The level reaches the web (react-native-web passes aria-level on); React Native's own types have no levels.
  const level = { 'aria-level': titleLevel } as object;
  const words = (margin: number) => <RNText accessibilityRole="header" { ...level } style={ [typeStyle('title', width, fonts), { color: colors.text, marginBottom: margin }, barWords] }>{ title }</RNText>;
  const heading = (margin: number) => !title ? null : bar ? (
    <View style={ [barRow, { marginBottom: margin }] }><TitleBarFill bar={ bar } />{ words(0) }</View>
  ) : words(margin);
  return (
    <View
      style={ [{ alignSelf: 'stretch', overflow: 'hidden', backgroundColor: variant === 'outline' && !look.bevel ? colors.raised : colors.surface, borderWidth: 1, borderColor: look.bevel ? 'transparent' : colors.border, borderRadius: corner(12, look), ...(bevelShadows ? { boxShadow: bevelShadows.raised } : null) }, style] }
      { ...restProps }
    >
      { title || subtitle || actions || children ? (
        <View style={ { padding: PADDING[padding] } }>
          { subtitle || actions ? (
            <View style={ [{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', rowGap: 8, columnGap: 12, marginBottom: 12 }, barRow] }>
              { bar ? <TitleBarFill bar={ bar } /> : null }
              { title || subtitle ? (
                <View style={ { flexShrink: 1, minWidth: 0 } }>
                  { title ? words(0) : null }
                  { subtitle ? <RNText style={ [small, { color: bar ? bar.text : colors['text-muted'], marginTop: 2 }] }>{ subtitle }</RNText> : null }
                </View>
              ) : null }
              { actions ? <TitleBarInk.Provider value={ bar?.text }><View style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>{ actions }</View></TitleBarInk.Provider> : null }
            </View>
          ) : heading(8) }
          { children }
        </View>
      ) : null }
      { caption ? (
        <View style={ { paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: colors.border } }>
          <RNText style={ [small, { color: colors['text-muted'] }] }>{ caption }</RNText>
        </View>
      ) : null }
    </View>
  );
}
