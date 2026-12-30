import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Tag, { type TagTone } from './Tag';
import { OUTLINE_MIX, mix, seeThrough } from './color';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';
import { CARD_STRIP, cardStripPad } from './shared/cardStrip';

/** One small card: its id, its title, and what else it says. */
export interface CardStripItem {
  /** What onOpen and onRemove get. Each card's own. */
  id: string;
  /** Its title, on one line. One too long for the card is cut short by the card. */
  title: string;
  /** A line under the title, in muted type, on one line. */
  text?: string;
  /** A short word before that line, as a small Tag ("Draft", "In Trash"). */
  tag?: string;
  /** The tag's tone: neutral if you leave it out. */
  tagTone?: TagTone;
  /** The card's colour instead of the theme's surface: any colour React Native takes, from the app. Pick one the theme's text reads on, as for a Panel's `fill`. */
  fill?: string;
  /** Drawn faded: its words in the muted colour and its fill thinned by half. It still opens. For something that is on its way out (in the trash), with a tag that says why. */
  faded?: boolean;
  /** The one that is open or shown now: edged in the text colour. */
  current?: boolean;
  /** It can't be opened or removed now. It keeps its place, so a screen reader can say what it is. */
  disabled?: boolean;
  /** What a screen reader calls the card, in place of its words ("Packing list, linked note 2 of 3"). */
  label?: string;
}

export interface CardStripProps extends Omit<ViewProps, 'children'> {
  /** The cards, in order. */
  items: CardStripItem[];
  /** What the cards are, read with the list ("Linked notes"). */
  label: string;
  /** Called with a card's id when it is pressed. */
  onOpen?: (id: string, event: GestureResponderEvent) => void;
  /**
   * Called with a card's id when a screen reader's Remove action is chosen on it (`removeLabel`). Take the card out of
   * `items`. Give a way to remove that everyone can reach too (where the card opens).
   */
  onRemove?: (id: string) => void;
  /**
   * How far the strip reaches past its own box at each side, in px: the padding of what it is in (16 in a Modal or a
   * Sheet, and at a phone's edge). The cards then slide under that padding, to the window's edge, while the first one
   * rests on the content's line. 0 if you leave it out.
   */
  bleed?: number;
  /** The app's own controls after the last card (a button that adds one). They slide with the cards. */
  after?: React.ReactNode;
  /** With onRemove: the name of the action a screen reader offers on a card. "Remove" if you leave it out. */
  removeLabel?: string;
  /** React Native styles for the strip, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// CardStrip.scss, from the same numbers (the web's metrics.json, copied): each card 160 wide, 8 apart; 8 inside on a
// phone and 12 from 640 up, a 1 edge, corners 8; two lines of 20 (the title at 600, then the tag and the muted words, 4
// apart); never under 44 tall. 4 is kept round the cards inside what scrolls (the focus ring's room, or `bleed` at the
// sides when that is more), and the strip reaches that far past its own box, so the cards stand where they would
// without it. Under the pointer (the web) the text washes in at 6%, pressed 12%; the current card is edged in the text
// colour, 1 more round it; a keyboard's focus (the web) is the accent ring, 2 out.
const { cardWidth, gap, padding, paddingWide, wideFrom, line, borderWidth, minHeight, radius, tagGap, ringRoom } = CARD_STRIP;
const HEX = /^#[0-9a-f]{6}$/i;

/**
 * A row of small cards that slides sideways when they do not fit: each card 160 wide with a title, an optional line
 * and tag, 8 apart. It slides under a finger and comes to rest on a card. A list to screen readers, each card a
 * button; a double tap opens, and with onRemove a card offers Remove as an action. `bleed` lets the cards run under
 * the padding of the window they are in. A phone has no arrow keys and no pointer: the web's keys and arrows are the web's.
 */
export default function CardStrip({ items = [], label, onOpen, onRemove, bleed = 0, after, removeLabel = 'Remove', style, ...restProps }: CardStripProps) {
  const { colors, look, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const caption = typeStyle('caption', width, fonts);
  const pad = cardStripPad(bleed);
  const inside = width >= wideFrom ? paddingWide : padding;
  const round = corner(radius, look);
  return (
    <View style={ [{ alignSelf: 'stretch', minWidth: 0 }, style] } { ...restProps }>
      <ScrollView
        horizontal
        role="list"
        aria-label={ label }
        accessibilityLabel={ label }
        showsHorizontalScrollIndicator={ false }
        snapToInterval={ cardWidth + gap }
        snapToAlignment="start"
        decelerationRate="fast"
        style={ { marginHorizontal: -pad, marginVertical: -ringRoom, flexGrow: 0 } }
        contentContainerStyle={ { paddingHorizontal: pad, paddingVertical: ringRoom, gap, alignItems: 'stretch' } }
      >
        { items.map((item) => {
          const base = item.fill ?? colors.surface;
          // Faded: the fill half way to the page. A colour that can't be mixed here (rgba(), a name) is drawn at half
          // strength over the page instead, which is the same thing for a solid colour.
          const mixed = item.faded && HEX.test(base) && HEX.test(colors.bg) ? mix(base, colors.bg, 0.5) : null;
          const ground = !item.faded ? base : mixed ?? colors.bg;
          return (
            <View key={ item.id } role="listitem" style={ { flexDirection: 'row' } }>
              <Pressable
                accessibilityRole="button"
                role="button"
                accessibilityLabel={ item.label }
                aria-label={ item.label }
                aria-current={ item.current ? true : undefined }
                aria-disabled={ item.disabled ? true : undefined }
                accessibilityState={ { disabled: !!item.disabled, selected: !!item.current } }
                accessibilityActions={ onRemove && !item.disabled ? [{ name: 'remove', label: removeLabel }] : undefined }
                onAccessibilityAction={ onRemove && !item.disabled ? (event) => { if (event.nativeEvent.actionName === 'remove') onRemove(item.id); } : undefined }
                onPress={ (event) => { if (!item.disabled) onOpen?.(item.id, event); } }
                style={ (state) => {
                  const { focused } = state as typeof state & { focused?: boolean };
                  return [
                    {
                      width: cardWidth,
                      minHeight,
                      justifyContent: 'center',
                      padding: inside,
                      borderWidth,
                      borderColor: item.current ? colors.text : look.bevel ? 'transparent' : colors.border,
                      borderRadius: round,
                      backgroundColor: ground,
                      overflow: 'hidden',
                    },
                    item.current ? { boxShadow: `0 0 0 1px ${colors.text}` } as ViewStyle : look.bevel && bevelShadows ? { boxShadow: bevelShadows.raised } as ViewStyle : null,
                    item.disabled ? { opacity: 0.5 } : null,
                    byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
                  ] as StyleProp<ViewStyle>;
                } }
              >
                { (state) => {
                  const { hovered } = state as typeof state & { hovered?: boolean };
                  const wash = item.disabled ? 0 : state.pressed ? OUTLINE_MIX.pressed : hovered ? OUTLINE_MIX.hover : 0;
                  return (
                    <>
                      { item.faded && !mixed ? <View pointerEvents="none" style={ [StyleSheet.absoluteFill, { backgroundColor: base, opacity: 0.5 }] } /> : null }
                      { wash ? <View pointerEvents="none" style={ [StyleSheet.absoluteFill, { backgroundColor: seeThrough(colors.text, wash) }] } /> : null }
                      <RNText numberOfLines={ 1 } style={ [caption, face('sans', '600', fonts), { lineHeight: line, color: item.faded ? colors['text-muted'] : colors.text }] }>{ item.title }</RNText>
                      { item.text || item.tag ? (
                        <View style={ { flexDirection: 'row', alignItems: 'center', gap: tagGap, height: line, minWidth: 0 } }>
                          { item.tag ? <Tag size="small" tone={ item.tagTone } style={ { flexShrink: 0, alignSelf: 'center' } }>{ item.tag }</Tag> : null }
                          { item.text ? <RNText numberOfLines={ 1 } style={ [caption, { lineHeight: line, flexShrink: 1, flexGrow: 1, minWidth: 0, color: colors['text-muted'] }] }>{ item.text }</RNText> : null }
                        </View>
                      ) : null }
                    </>
                  );
                } }
              </Pressable>
            </View>
          );
        }) }
        { after ? <View style={ { flexDirection: 'row', alignItems: 'center', gap } }>{ after }</View> : null }
      </ScrollView>
    </View>
  );
}
