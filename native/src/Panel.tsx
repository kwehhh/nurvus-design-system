import React from 'react';
import { Pressable, StyleSheet, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { BEVEL_FRAME, TitleBarFill, TitleBarInk } from './Bevel';
import { OUTLINE_MIX, seeThrough } from './color';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';
import { phoneSpace } from './shared/phone';
import M from './shared/panelMetrics.json';

export type PanelPadding = 'none' | 'small' | 'medium';
export type PanelTitleLevel = 2 | 3 | 4 | 5 | 6;
export type PanelTitleSize = 'medium' | 'small';
export type PanelVariant = 'default' | 'outline' | 'gradient';

export interface PanelProps extends Omit<ViewProps, 'children'> {
  /** Heading at the top of the panel. */
  title?: React.ReactNode;
  /** A line under the title, in muted caption type: what the panel shows, or its period ("Last 30 days"). */
  subtitle?: React.ReactNode;
  /** Controls at the right of the title (a toggle, a link, a small button); they wrap under it when there's no room. */
  actions?: React.ReactNode;
  /** The title's heading level, so the page's headings go in order (an h2 page section, an h4 inside one): 3 if you leave it out. */
  titleLevel?: PanelTitleLevel;
  /** The title's size: medium (18 on 24, a window's title; the default) or small (16 on 24, the body's size at the title's weight), for a card among many on a dense page, where a row of 18s shouts. */
  titleSize?: PanelTitleSize;
  /** Footer line under a hairline, in caption type. */
  caption?: React.ReactNode;
  /** Inner spacing: none (e.g. a full-bleed image), small (12px) or medium (16px). On a phone small and medium are both 8px. */
  padding?: PanelPadding;
  /** Fill: default (the theme's surface: grey on a white page in a light theme) or outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`, as Button's outline), for panels on a tinted page or panels that hold grey parts, so nothing sits grey on grey. A bevelled theme keeps its window face. gradient: the card fades from top to foot, from `--nv-raised` to `--nv-shade` (white to the grey card in a light theme, the card to the page in a dark one), for a page of figures and charts; one fill on a screen. */
  variant?: PanelVariant;
  /**
   * The card's colour instead of the theme's surface: any colour React Native takes, from the app (a note's colour).
   * Pick one the theme's text reads on, in every theme the app has: the words keep the theme's text colour. The hairline stays.
   */
  fill?: string;
  /**
   * Makes the whole card a thing to press (a note that opens): a press anywhere on it but its own controls calls this.
   * A screen reader finds it first, a button the size of the card, named by the title (or `pressLabel`); the card
   * washes on hover and press and shows the focus ring. Buttons and fields inside keep working on their own.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** With onPress: what a screen reader calls the press ("Open Groceries"). Left out, the title names it (with no title, what the card says). */
  pressLabel?: string;
  /** The panel's content. */
  children?: React.ReactNode;
  /** React Native styles for the card, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Panel.scss: the surface (outline: raised, but a bevelled theme keeps its face), a 1px edge, 12 corners; the body 16 in (12 small, 0 none; on a phone 8 for both, shared/phone.ts); the title a window's (Title level 3: 18 on a 24 line, semibold, the title role's tracking; shared/panelMetrics.json), 8
// above what follows; with a subtitle or actions, a header row (title and subtitle at the left, 2 apart; actions at the
// right, 8 apart, wrapping under it: 8 down, 12 across), 12 above what follows; the caption 12 / 16 in (12 / 8 on a phone), under a hairline,
// in muted caption type.
const PADDING: Record<PanelPadding, number> = { none: 0, small: 12, medium: 16 };

/** Words in a title, for the press's name: a string or a number as it is, an element's own words, nothing else. */
const words = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(words).join('');
  if (React.isValidElement(node)) return words((node.props as { children?: React.ReactNode }).children);
  return '';
};

/**
 * A card: the theme's surface (white with variant="outline", fading from top to foot with
 * variant="gradient"), a hairline
 * border and 12px corners, with an optional title and a caption footer. Use it to group related content. A
 * subtitle under the title and actions beside it make a header row; titleLevel
 * sets its heading (a phone's screen reader hears "heading"; levels are the web's).
 * `fill` gives it the app's colour and `onPress` makes the whole card a thing to
 * press, its own controls still working inside it.
 */
export default function Panel({ title, subtitle, actions, titleLevel = 3, titleSize = 'medium', caption, padding = 'medium', variant = 'default', fill, onPress, pressLabel, children, style, ...restProps }: PanelProps) {
  const { colors, look, bevelShadows } = useNurvusTheme();
  // The press's look, from either of its two parts (below): under the pointer, pressed, focused from the keyboard.
  const [hovered, setHovered] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const small = typeStyle('caption', width, fonts);
  // A theme with title bars (look.titleBar), as Panel.scss: the title row is the window's bar, across the top inside the
  // frame (its padding less the bevel's), its words in the ui font at caption size.
  const bar = look.titleBar;
  // On a phone the room inside is 8 where a desk keeps 16 (and small's 12): phoneSpace, the one rule.
  const pad = phoneSpace(PADDING[padding], width);
  const reach = bar ? pad - (look.bevel ? BEVEL_FRAME : 0) : 0;
  const barRow = bar ? { marginTop: -reach, marginHorizontal: -reach, paddingVertical: 2, paddingHorizontal: 4 } : null;
  const barWords = bar ? [small, face('ui', '600', fonts), { color: bar.text }] : null;
  // The level reaches the web (react-native-web passes aria-level on); React Native's own types have no levels.
  const level = { 'aria-level': titleLevel } as object;
  // The title, as Panel.scss: Title level 3 on a 24 line (titleSize, titleLine) in the title role's weight and tracking,
  // as a Modal's and a Sheet's; titleSize="small" is the body's size at the title's weight.
  const role = typeStyle('title', width, fonts);
  const titleType = { ...role, fontSize: M.titleSize, lineHeight: M.titleLine, letterSpacing: ((role.letterSpacing ?? 0) / (role.fontSize ?? M.titleSize)) * M.titleSize };
  const titleText = (margin: number) => <RNText accessibilityRole="header" { ...level } style={ [titleSize === 'small' ? [typeStyle('body', width, fonts), face('sans', '600', fonts)] : titleType, { color: colors.text, marginBottom: margin }, barWords] }>{ title }</RNText>;
  const heading = (margin: number) => !title ? null : bar ? (
    <View style={ [barRow, { marginBottom: margin }] }><TitleBarFill bar={ bar } />{ titleText(0) }</View>
  ) : titleText(margin);
  const radius = corner(12, look);
  // variant="gradient" (Panel.scss): from fade-top to fade-foot (contrast.mjs, fadeOf), drawn by a layer under the content; the
  // card itself takes fade-foot, what the layer ends on. An app's fill and a bevelled theme's window face come first.
  const fades = variant === 'gradient' && !fill && !look.bevel;
  const fade = fades ? `linear-gradient(180deg, ${colors['fade-top']}, ${colors['fade-foot']})` : undefined;
  const fadeLayer = fade ? <View pointerEvents="none" style={ { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: fade, experimental_backgroundImage: fade } as ViewStyle } /> : null;
  const card: ViewStyle = { alignSelf: 'stretch', overflow: 'hidden', backgroundColor: fill ?? (fades ? colors['fade-foot'] : variant === 'outline' && !look.bevel ? colors.raised : colors.surface), borderWidth: 1, borderColor: look.bevel ? 'transparent' : colors.border, borderRadius: radius, ...(bevelShadows ? { boxShadow: bevelShadows.raised } : null) };
  const inside = (
    <>
      { title || subtitle || actions || children ? (
        <View style={ { padding: pad } }>
          { subtitle || actions ? (
            <View style={ [{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', rowGap: 8, columnGap: 12, marginBottom: 12 }, barRow] }>
              { bar ? <TitleBarFill bar={ bar } /> : null }
              { title || subtitle ? (
                <View style={ { flexShrink: 1, minWidth: 0 } }>
                  { title ? titleText(0) : null }
                  { subtitle ? <RNText style={ [small, { color: bar ? bar.text : colors['text-muted'], marginTop: 2 }] }>{ subtitle }</RNText> : null }
                </View>
              ) : null }
              { actions ? <TitleBarInk.Provider value={ bar?.text }><View style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 } }>{ actions }</View></TitleBarInk.Provider> : null }
            </View>
          ) : heading(M.titleBelow) }
          { children }
        </View>
      ) : null }
      { caption ? (
        <View style={ { paddingVertical: 12, paddingHorizontal: phoneSpace(16, width), borderTopWidth: 1, borderTopColor: colors.border } }>
          <RNText style={ [small, { color: colors['text-muted'] }] }>{ caption }</RNText>
        </View>
      ) : null }
    </>
  );
  if (!onPress) return <View style={ [card, style] } { ...restProps }>{ fadeLayer }{ inside }</View>;
  // A card to press (Panel.scss's [data-pressable]). Two parts, as the web's button under the content: the card itself
  // takes a press anywhere its own controls don't (a press goes to the deepest thing that takes it, so a Checkbox or a
  // Button inside keeps its own), but it is no element to a screen reader, so the controls inside stay its own stops;
  // and first inside it, under the content, a button the size of the card, named by the title, is what a screen reader
  // finds and what the keyboard focuses. The wash is the outline Button's: the text at 6% while the pointer is on the
  // card, 12% while the card itself is pressed (not a control inside it).
  const name = pressLabel ?? (words(title) || undefined);
  const wash = pressed ? OUTLINE_MIX.pressed : hovered ? OUTLINE_MIX.hover : 0;
  const press = { onPress, onPressIn: () => setPressed(true), onPressOut: () => setPressed(false) };
  return (
    <Pressable
      accessible={ false }
      focusable={ false }
      tabIndex={ -1 }
      style={ [card, byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null, style] }
      onHoverIn={ () => setHovered(true) }
      onHoverOut={ () => setHovered(false) }
      { ...press }
      { ...restProps }
    >
      { fadeLayer }
      <Pressable
        accessibilityRole="button"
        role="button"
        accessibilityLabel={ name }
        aria-label={ name }
        style={ [StyleSheet.absoluteFill, { borderRadius: Math.max(0, radius - 1) }, wash ? { backgroundColor: seeThrough(colors.text, wash) } : null] }
        onFocus={ () => setFocused(true) }
        onBlur={ () => setFocused(false) }
        { ...press }
      />
      { inside }
    </Pressable>
  );
}
