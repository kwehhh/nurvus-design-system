import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text as RNText, View, useWindowDimensions, type GestureResponderEvent, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Button from './Button';
import Menu from './Menu';
import type { IconName } from './Icon';
import { FLOATS, FLOAT_PADDING, floatRoom, floatShift, floatSide, floatStart } from './shared/floatFit';
import Tag, { type TagTone } from './Tag';
import { OUTLINE_MIX, mix, seeThrough } from './color';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';
import { CARD_STRIP, cardStripControl, cardStripPad, cardStripPinned, cardStripPosition } from './shared/cardStrip';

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
  /**
   * What can be done to the card, where it is: Remove, Move Earlier, Move Later. One action is its own small button
   * at the card's end (its `icon`, or a cross), done in one press. Two or more are a menu behind a "more" button
   * there. The button is beside the card's own, never inside it, and the card's words are cut before it. Under a
   * finger it always shows.
   */
  actions?: CardStripAction[];
  /** What a screen reader calls this card's "more" button, in place of the strip's `menuLabel` and the title ("More for Packing list"). */
  menuLabel?: string;
}

/** One thing that can be done to a card. The shape of a Menu's action, with words for a name. */
export interface CardStripAction {
  /** What it does, in a word or two ("Remove"): the menu row's words, or, with the card's title, the lone button's name. */
  label: string;
  /** Called when it is chosen. Change `items` as it asks. */
  onSelect?: (event: GestureResponderEvent) => void;
  /** Its icon: the lone button's drawing (a cross if you leave it out), or the menu row's. */
  icon?: IconName;
  /** Shown, but it can't be chosen now (Move Earlier on the first card). */
  disabled?: boolean;
  /** In a menu: a hairline above it, to set it apart (Remove under the moves). */
  divider?: boolean;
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
  /**
   * The app's own control that stays in view while the cards slide (a button that adds a card): beside the cards, at
   * the strip's end, and never over them. Where it would leave the cards less than one whole card and 32 of the next,
   * it goes under them instead. Keep it short: a small Button.
   */
  pinned?: React.ReactNode;
  /** What a card's "more" button (two or more `actions`) is called, before the card's title ("More, Packing list"). "More" if you leave it out. */
  menuLabel?: string;
  /** With onRemove: the name of the action a screen reader offers on a card. "Remove" if you leave it out. */
  removeLabel?: string;
  /**
   * Says where the person is among the cards, in a short caption under them, at their end edge ("3 of 8"): the card
   * the row is slid to. For a long row, where how many more there are matters. Not read by a screen reader, which is
   * told the same by the list.
   */
  position?: boolean;
  /** The caption's words, from the card's place in `items` (0 for the first) and how many there are. "3 of 8" if you leave it out. */
  positionLabel?: (index: number, count: number) => string;
  /**
   * Called with the card the person is at (its place in `items`, 0 for the first) and how many there are: once it is
   * known, and each time either changes. With or without `position`, so an app can say it somewhere of its own.
   * Never called with no cards.
   */
  onPosition?: (index: number, count: number) => void;
  /** React Native styles for the strip, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// CardStrip.scss, from the same numbers (the web's metrics.json, copied): each card 160 wide, 8 apart; 8 inside on a
// phone and 12 from 640 up, a 1 edge, corners 8; two lines of 20 (the title at 600, then the tag and the muted words, 4
// apart); never under 44 tall. 4 is kept round the cards inside what scrolls (the focus ring's room, or `bleed` at the
// sides when that is more), and the strip reaches that far past its own box, so the cards stand where they would
// without it. Under the pointer (the web) the text washes in at 6%, pressed 12%; the current card is edged in the text
// colour, 1 more round it; a keyboard's focus (the web) is the accent ring, 2 out.
// A card with actions keeps 40 at its end (4 + the 32 button + 4) and the button stands over that room, beside the
// card's own Pressable in the list item: the words end before it. The control that stays (`pinned`) is beside what
// scrolls, 8 from it, or under it, 8 below, by the web's own rule (shared/cardStrip.ts cardStripPinned).
// `position` adds the caption that says where the person is ("3 of 8"): under the cards, 8 below, at their end edge,
// in the muted colour, its figures all one width; where the control that stays is under the cards, on that control's
// line, at its end. Which card it is comes from how far the row is slid, by the web's own rule (cardStripPosition),
// with each card's edges from the same numbers (the room at the start, then 160 and 8 for each).
const { cardWidth, gap, padding, paddingWide, wideFrom, line, borderWidth, minHeight, radius, tagGap, ringRoom, pinnedGap, actionButton, actionInset, actionGap, positionGap } = CARD_STRIP;
const HEX = /^#[0-9a-f]{6}$/i;
const MENU_GAP = FLOATS.dropdown ? FLOATS.dropdown.gap : 4;
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * A card's menu, over the screen: a Dropdown's popup (the surface, a hairline, 10 corners, 4 inside, its shadow)
 * holding a Menu of the card's actions, placed by the rules every floating part keeps (shared/floatFit.ts): under
 * its button, its end on the button's end, above it where under has no room, never past a side of the screen. Only
 * the screen bounds it: the row that scrolls does not cut it. A press anywhere else, or Android's back, closes it.
 */
function CardMenu({ at, actions, label, onClose }: { at: { x: number; y: number; width: number; height: number }; actions: CardStripAction[]; label: string; onClose: () => void }) {
  const { colors } = useNurvusTheme();
  const screen = useWindowDimensions();
  const insets = React.useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const safeHeight = screen.height - insets.top - insets.bottom;
  const top = at.y - insets.top;
  const bottom = top + at.height;
  const tall = size ? size.height : 0;
  const up = floatSide('bottom', top, bottom, tall, safeHeight, MENU_GAP) === 'top';
  const room = floatRoom(up ? 'top' : 'bottom', top, bottom, tall, safeHeight, MENU_GAP);
  const wide = size ? size.width : 0;
  const start = floatStart(at.x, at.x + at.width, wide, 'end');
  const left = start + floatShift(start, wide, screen.width);
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ onClose }>
      <Pressable accessibilityLabel="Close the menu" style={ StyleSheet.absoluteFill } onPress={ onClose } />
      <View
        onLayout={ (event) => { const { width, height } = event.nativeEvent.layout; setSize((was) => (was && was.width === width && was.height === height ? was : { width, height })); } }
        style={ [
          { position: 'absolute', left, minWidth: 192, maxWidth: screen.width - FLOAT_PADDING * 2, padding: 4, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface, boxShadow: '0 12px 32px rgba(0, 0, 0, 0.24)' },
          up ? { top: Math.max(insets.top + FLOAT_PADDING, at.y - MENU_GAP - Math.min(tall, room ?? tall)) } : { top: at.y + at.height + MENU_GAP },
          room !== null ? { maxHeight: room, overflow: 'hidden' } : null,
          // Measured before it is seen, so it never shows in the wrong place.
          size ? null : { opacity: 0 },
        ] as StyleProp<ViewStyle> }
      >
        <Menu kind="actions" label={ label } sections={ [{ items: actions.map((action) => ({ label: action.label, icon: action.icon, disabled: action.disabled, divider: action.divider, onSelect: (event: GestureResponderEvent) => { onClose(); action.onSelect?.(event); } })) }] } />
      </View>
    </Modal>
  );
}

/**
 * A row of small cards that slides sideways when they do not fit: each card 160 wide with a title, an optional line
 * and tag, 8 apart. It slides under a finger and comes to rest on a card. A list to screen readers, each card a
 * button; a double tap opens, and with onRemove a card offers Remove as an action. `bleed` lets the cards run under
 * the padding of the window they are in. A card can have its own actions (`actions`: one is a button on the card, more
 * are a menu), and one control can stay in view while the cards slide (`pinned`). A phone has no arrow keys and no
 * pointer: the web's keys and arrows are the web's, and a card's button always shows. `position` says where the person
 * is among the cards ("3 of 8").
 */
export default function CardStrip({
  items = [],
  label,
  onOpen,
  onRemove,
  bleed = 0,
  after,
  pinned,
  menuLabel = 'More',
  removeLabel = 'Remove',
  position = false,
  positionLabel = (index, count) => `${index + 1} of ${count}`,
  onPosition,
  style,
  ...restProps
}: CardStripProps) {
  const { colors, look, bevelShadows } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width } = useWindowDimensions();
  const caption = typeStyle('caption', width, fonts);
  // Where the person is ("3 of 8"): the smallest size the scale has (hint, 12 on 16), as the web's.
  const hint = typeStyle('hint', width, fonts);
  const pad = cardStripPad(bleed);
  const inside = width >= wideFrom ? paddingWide : padding;
  const round = corner(radius, look);
  // The control that stays: beside the cards while they keep their room, else under them. Both widths are measured.
  const hasPinned = pinned !== undefined && pinned !== null && pinned !== false;
  const [room, setRoom] = React.useState(0);
  const [pinnedWidth, setPinnedWidth] = React.useState(0);
  const place = hasPinned ? cardStripPinned(room, pinnedWidth) : null;
  const padEnd = place === 'beside' ? ringRoom : pad;
  // The one menu the cards share: whose it is, and where its button is on the screen.
  const [menu, setMenu] = React.useState<{ id: string; at: { x: number; y: number; width: number; height: number } } | null>(null);
  const buttons = React.useRef<Record<string, View | null>>({});
  const shown = menu ? items.find((item) => item.id === menu.id) : undefined;
  // Where the person is among the cards: read only when it is asked for (`position` or `onPosition`), as the row is
  // slid, laid out, or given more or fewer cards. The first card until then, which is where a row at rest is. `told`
  // is what onPosition was last called with.
  const count = items.length;
  const tracks = position || !!onPosition;
  const [at, setAt] = React.useState(0);
  const here = count ? Math.min(at, count - 1) : -1;
  const row = React.useRef({ slid: 0, view: 0, all: 0 });
  const where = (now: { slid?: number; view?: number; all?: number }) => {
    const { slid, view, all } = Object.assign(row.current, now);
    const starts = items.map((_, i) => pad + i * (cardWidth + gap));
    const index = cardStripPosition(slid, view, all - view, starts, starts.map((start) => start + cardWidth));
    if (index >= 0) setAt(index);
  };
  const told = React.useRef<{ index: number; count: number } | null>(null);
  const tell = React.useRef(onPosition);
  tell.current = onPosition;
  React.useEffect(() => {
    if (!tracks || here < 0) { told.current = null; return; }
    if (told.current && told.current.index === here && told.current.count === count) return;
    told.current = { index: here, count };
    tell.current?.(here, count);
  }, [tracks, here, count]);
  const captioned = position && count > 0;
  // With the caption the strip's boxes wrap as the web's do: the cards and, beside them, the control that stays on
  // the first line; the caption on the next, under the cards. Without it the strip is laid out as it always was.
  const laidOut: ViewStyle | null = captioned
    ? { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: pinnedGap, rowGap: positionGap }
    : hasPinned ? { flexDirection: place === 'under' ? 'column' : 'row', alignItems: place === 'under' ? 'stretch' : 'center', gap: pinnedGap } : null;
  return (
    <View
      onLayout={ hasPinned ? (event) => setRoom(event.nativeEvent.layout.width) : undefined }
      style={ [{ alignSelf: 'stretch', minWidth: 0 }, laidOut, style] }
      { ...restProps }
    >
      <View style={ captioned && !(hasPinned && place !== 'under') ? { flexBasis: '100%', minWidth: 0 } : hasPinned && place !== 'under' ? { flex: 1, minWidth: 0 } : { alignSelf: 'stretch', minWidth: 0 } }>
      <ScrollView
        horizontal
        role="list"
        aria-label={ label }
        accessibilityLabel={ label }
        showsHorizontalScrollIndicator={ false }
        snapToInterval={ cardWidth + gap }
        snapToAlignment="start"
        decelerationRate="fast"
        scrollEventThrottle={ tracks ? 16 : undefined }
        onScroll={ tracks ? (event: NativeSyntheticEvent<NativeScrollEvent>) => { const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent; where({ slid: contentOffset.x, view: layoutMeasurement.width, all: contentSize.width }); } : undefined }
        onLayout={ tracks ? (event) => where({ view: event.nativeEvent.layout.width }) : undefined }
        onContentSizeChange={ tracks ? (all) => where({ all }) : undefined }
        style={ { marginStart: -pad, marginEnd: -padEnd, marginVertical: -ringRoom, flexGrow: 0 } }
        contentContainerStyle={ { paddingStart: pad, paddingEnd: padEnd, paddingVertical: ringRoom, gap, alignItems: 'stretch' } }
      >
        { items.map((item) => {
          const base = item.fill ?? colors.surface;
          // Faded: the fill half way to the page. A colour that can't be mixed here (rgba(), a name) is drawn at half
          // strength over the page instead, which is the same thing for a solid colour.
          const mixed = item.faded && HEX.test(base) && HEX.test(colors.bg) ? mix(base, colors.bg, 0.5) : null;
          const ground = !item.faded ? base : mixed ?? colors.bg;
          const control = cardStripControl(item);
          const one = control === 'action' && item.actions ? item.actions[0] : null;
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
                      paddingEnd: control === 'none' ? inside : actionInset + actionButton + actionGap - borderWidth,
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
              { control !== 'none' ? (
                <View ref={ (node) => { buttons.current[item.id] = node; } } collapsable={ false } style={ { position: 'absolute', top: 0, bottom: 0, end: actionInset, justifyContent: 'center' } as ViewStyle }>
                  { one ? (
                    <Button
                      type="ghost"
                      shape="round"
                      size="small"
                      icon={ one.icon ?? 'close' }
                      accessibilityLabel={ `${one.label}, ${item.title}` }
                      aria-label={ `${one.label}, ${item.title}` }
                      disabled={ one.disabled }
                      onPress={ (event) => one.onSelect?.(event) }
                    />
                  ) : (
                    <Button
                      type="ghost"
                      shape="round"
                      size="small"
                      icon="more-horizontal"
                      accessibilityLabel={ item.menuLabel ?? `${menuLabel}, ${item.title}` }
                      aria-label={ item.menuLabel ?? `${menuLabel}, ${item.title}` }
                      aria-expanded={ !!menu && menu.id === item.id }
                      onPress={ () => buttons.current[item.id]?.measureInWindow((x, y, width, height) => setMenu({ id: item.id, at: { x, y: y + (height - actionButton) / 2, width, height: actionButton } })) }
                    />
                  ) }
                </View>
              ) : null }
            </View>
          );
        }) }
        { after ? <View style={ { flexDirection: 'row', alignItems: 'center', gap } }>{ after }</View> : null }
      </ScrollView>
      </View>
      { hasPinned ? (
        <View onLayout={ (event) => setPinnedWidth(event.nativeEvent.layout.width) } style={ { flexDirection: 'row', alignItems: 'center', alignSelf: place === 'under' ? 'flex-start' : 'center', gap, flexShrink: 0, maxWidth: '100%' } }>{ pinned }</View>
      ) : null }
      { captioned ? (
        // Hidden from a screen reader: the list has told it the card's place and how many there are already. Beside
        // the control that stays it ends where the cards do, not under that control; with the control under the
        // cards it takes what is left of the control's line (the control at the top of that line, as without it).
        <View
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={ [{ alignItems: 'flex-end', minWidth: 0 }, place === 'under' ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : { flexBasis: '100%' }, place === 'beside' ? { paddingEnd: pinnedWidth + pinnedGap } : null] }
        >
          <RNText aria-hidden accessibilityElementsHidden importantForAccessibility="no" style={ [hint, { color: colors['text-muted'], fontVariant: ['tabular-nums'] }] }>{ positionLabel(here, count) }</RNText>
        </View>
      ) : null }
      { menu && shown && shown.actions && cardStripControl(shown) === 'menu' ? (
        <CardMenu at={ menu.at } actions={ shown.actions } label={ shown.menuLabel ?? `${menuLabel}, ${shown.title}` } onClose={ () => setMenu(null) } />
      ) : null }
    </View>
  );
}
