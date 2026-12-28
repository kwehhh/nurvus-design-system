import React, { useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Modal, Platform, ScrollView, Text as RNText, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { mix } from './color';
import { FLOATS, FLOAT_PADDING, floatRoom, floatShift, floatSide, floatStart } from './shared/floatFit';

// Select's own numbers for the rules every floating part keeps (shared/floatFit.ts).
const POPUP_GAP = FLOATS.select.gap;
const POPUP_PADDING = FLOAT_PADDING;
import { groupOptions, selectKey } from './shared/select';
import { face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { touch } from './touch';
import Wings from './Wings';
import { byKeys } from './byKeys';

export interface SelectOption {
  /** The value onChange reports. */
  value: string;
  /** What the option says. */
  label: React.ReactNode;
  /** A second, quieter line under the label. */
  description?: React.ReactNode;
  /** Options with the same group are listed together, under the group as a heading. */
  group?: string;
  /** Shown, but can't be picked. */
  disabled?: boolean;
  /** The text typing matches, when the label isn't plain text. Defaults to the label. */
  textValue?: string;
}

/** Where an option stands while the list is open. */
export interface SelectOptionState {
  /** It is the picked value. */
  selected: boolean;
  /** The pointer or a finger is on it. */
  active: boolean;
}

export interface SelectProps extends Omit<ViewProps, 'children'> {
  /** The options, in order (grouped ones are listed together under their group). */
  options: SelectOption[];
  /** The picked value. Pass it with onChange to control the select yourself. */
  value?: string;
  /** The value it starts with, when you don't pass value. */
  defaultValue?: string;
  /** Called when an option is picked (not when the same one is picked again). */
  onChange?: (value: string, option: SelectOption) => void;
  /** Accessible name (screen readers say it), e.g. "Theme". */
  label: string;
  /** Shown while nothing is picked. */
  placeholder?: React.ReactNode;
  /** Draws an option's content instead of its label and description. */
  renderOption?: (option: SelectOption, state: SelectOptionState) => React.ReactNode;
  /** Draws the picked option inside the button instead of its label. */
  renderValue?: (option: SelectOption | undefined) => React.ReactNode;
  /**
   * small (the default) is 32 tall, a small Button's height; medium is 40, a medium TextField's, Button's and Dropdown's,
   * so a Select lines up in a row of them.
   */
  size?: 'small' | 'medium';
  /** Which edge of the button the list lines up with. */
  align?: 'start' | 'end';
  /** Can't be opened. */
  disabled?: boolean;
  /** React Native styles for the select (the button's wrapper, as the web's className), after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Select.scss: the button 32 tall (40 medium), 4 / 8 / 4 / 12 inside (8 above and below medium), a 1px edge in
// border-strong, 8 corners, the card colour (surface; surface-hover hovered), its words 14/20, 8 apart, the placeholder
// muted; the wings for a chevron (two bars 6 × 1.5: ⌄, and ⌃ while open), 16 wide. The list: 4 under the
// button, at least as wide, up to 360 tall (it scrolls), 4 inside, a 1px edge in border, 10 corners, the card colour, a
// 0 12 32 shadow of black at 24%; it fades and slides in over 0.12s (not with less motion). A group: 4 above and a
// hairline over it, its name 12/16 at 600, spaced 0.04em, in capitals, muted, 4 / 8 in. An option: 6 / 32 / 6 / 8 in, 6
// corners, its words 14/20 and a description 12/16 muted under them; under the pointer (or a finger) surface-hover;
// picked accent-soft, 500, and a check 12 from the right (5 x 10, a 2 line in the
// accent); both, the accent at 22%. Disabled: half strength. To a finger the button and each option reach 44.
const SIZES = { small: { height: 32, padY: 4 }, medium: { height: 40, padY: 8 } } as const;
const FINGER = 44;
const SPEED = 120;
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/** Where the button is on the screen, to put the list under it. */
interface Rect { x: number; y: number; width: number; height: number }

/** The wings (Wings.tsx), as every chevron that opens something: ⌄, and ⌃ while open, in a box 16 wide. */
function Chevron({ color, open }: { color: string; open: boolean }) {
  return (
    <View style={ { width: 16, alignItems: 'center', justifyContent: 'center' } } aria-hidden>
      <Wings open={ open } color={ color } />
    </View>
  );
}

/**
 * Pick one value from a list: a button that opens the list under it (over the screen, so a scrolling pane does not
 * cut it off). The list stays inside the screen, by the rules every floating part of NURVUS keeps (shared/floatFit.ts): above the button when
 * there is no room below, moved in from a side of the screen it would pass, and cut to its side's room, where it scrolls. A press picks; a press outside, the back button (Android) or Esc
 * (the web) closes it. Options can be grouped, and drawn your own way. Screen readers hear a combo box with its value,
 * and options, the picked one selected.
 */
export default function Select({
  options = [],
  value,
  defaultValue,
  onChange,
  label,
  placeholder = 'Choose',
  renderOption,
  renderValue,
  align = 'start',
  size = 'small',
  disabled = false,
  style,
  ...restProps
}: SelectProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
  const { groups, ordered } = React.useMemo(() => groupOptions(options), [options]);
  const [inner, setInner] = useState(defaultValue);
  const chosen = value !== undefined ? value : inner;
  const selected = ordered.findIndex((o) => o.value === chosen);
  const chosenOption = selected >= 0 ? ordered[selected] : undefined;
  const [open, setOpen] = useState(false);
  // The option the list is on (the web's aria-activedescendant): it opens on the picked one, as the web's (select.ts's
  // own Enter), then follows the pointer, or the finger. The surface's hover marks it.
  const [active, setActive] = useState(-1);
  const [at, setAt] = useState<Rect | null>(null);
  const [listHeight, setListHeight] = useState(0);
  const [listWidth, setListWidth] = useState(0);
  const trigger = useRef<View>(null);
  const shown = useRef(new Animated.Value(0)).current;
  const finger = touch();
  const m = SIZES[size];
  const words: TextStyle = { ...face('sans', '400', fonts), fontSize: 14, lineHeight: 20, color: colors.text };
  const small: TextStyle = { ...face('sans', '400', fonts), fontSize: 12, lineHeight: 16, color: colors['text-muted'] };

  useEffect(() => {
    if (!open) { shown.setValue(0); return undefined; }
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (live) Animated.timing(shown, { toValue: 1, duration: still ? 0 : SPEED, useNativeDriver: Platform.OS !== 'web' }).start();
    });
    return () => { live = false; };
  }, [open, shown]);

  const toggle = () => {
    if (disabled) return;
    if (open) { setOpen(false); return; }
    trigger.current?.measureInWindow((x, y, width, height) => {
      setAt({ x, y, width, height });
      setListHeight(0);
      setListWidth(0);
      const opened = selectKey('Enter', false, { open: false, active, selected }, ordered);
      setActive(opened && opened.type === 'open' ? opened.active : -1);
      setOpen(true);
    });
  };
  const pick = (index: number) => {
    const option = ordered[index];
    if (!option || option.disabled) return;
    if (value === undefined) setInner(option.value);
    if (onChange && option.value !== chosen) onChange(option.value, option);
    setOpen(false);
  };

  // Collisions, the web's own rules (shared/floatFit.ts), counted inside the safe area: under the button, 4 down; above
  // it where the list would pass the screen's foot and there is more room above (flip); cut to its side's room, where
  // it scrolls; and moved in from a side of the screen it would pass, to end 8 inside (shift).
  const safeHeight = screenHeight - insets.top - insets.bottom;
  const top = at ? at.y - insets.top : 0;
  const bottom = at ? top + at.height : 0;
  const tall = Math.min(listHeight, 360);
  const up = !!at && floatSide(FLOATS.select.side || 'bottom', top, bottom, tall, safeHeight, POPUP_GAP) === 'top';
  const room = at ? floatRoom(up ? 'top' : 'bottom', top, bottom, tall, safeHeight, POPUP_GAP) : null;
  const shift = at && listWidth > 0 ? floatShift(floatStart(at.x, at.x + at.width, listWidth, align), listWidth, screenWidth) : 0;
  const place: ViewStyle = at ? {
    position: 'absolute',
    minWidth: Math.min(at.width, screenWidth - POPUP_PADDING * 2),
    maxWidth: screenWidth - POPUP_PADDING * 2,
    maxHeight: Math.min(360, room ?? 360),
    ...(up ? { top: Math.max(insets.top + POPUP_PADDING, at.y - POPUP_GAP - Math.min(tall, room ?? tall)) } : { top: at.y + at.height + POPUP_GAP }),
    // Laid out from the screen's own side and moved to its button (`from`, below), not laid out at the button: a list
    // laid out there is given only the room from the button to the screen's side, and would wrap a long option's
    // words in that, where it has the whole screen less 8 at each side (maxWidth, above).
    ...(align === 'end' ? { right: 0 } : { left: 0 }),
  } : {};
  // Its left edge on the button's; align end: its right edge on the button's.
  const from = at ? (align === 'end' ? -Math.max(0, screenWidth - (at.x + at.width)) : at.x) : 0;

  const drawOption = (option: SelectOption, index: number) => {
    const isPicked = index === selected;
    return (
      <Pressable
        key={ `${option.value}-${index}` }
        role="option"
        accessibilityState={ { selected: isPicked, disabled: !!option.disabled } }
        // The web's name for the same state (react-native-web writes aria-* only): which option is the chosen one.
        aria-selected={ isPicked }
        disabled={ option.disabled }
        onPress={ () => pick(index) }
        onHoverIn={ () => { if (!option.disabled) setActive(index); } }
        onPressIn={ () => { if (!option.disabled) setActive(index); } }
        style={ () => {
          const on = index === active;
          return [
            { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6, paddingBottom: 6, paddingLeft: 8, paddingRight: 32, borderRadius: 6, overflow: 'hidden', opacity: option.disabled ? 0.5 : 1 },
            finger ? { minHeight: FINGER } : null,
            isPicked ? { backgroundColor: on ? mix(colors.accent, colors.surface, 0.22) : colors['accent-soft'] } : on ? { backgroundColor: colors['surface-hover'] } : null,
          ] as StyleProp<ViewStyle>;
        } }
      >
        { () => {
          const on = index === active;
          return (
            <>
              { renderOption ? renderOption(option, { selected: isPicked, active: on }) : (
                // No numberOfLines: in a list as wide as the screen allows, a long option goes onto a second line (the web's rule).
                <View style={ { flexDirection: 'column', minWidth: 0, flexShrink: 1 } }>
                  <RNText style={ [words, isPicked ? face('sans', '500', fonts) : null] }>{ option.label }</RNText>
                  { option.description !== undefined ? <RNText style={ small }>{ option.description }</RNText> : null }
                </View>
              ) }
              { isPicked ? (
                <View style={ { pointerEvents: 'none', position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' } }>
                  <View style={ { width: 5, height: 10, marginTop: -2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: colors.accent, transform: [{ rotate: '45deg' }] } } />
                </View>
              ) : null }
            </>
          );
        } }
      </Pressable>
    );
  };

  const shownValue = chosenOption ? (renderValue ? renderValue(chosenOption) : chosenOption.label) : (renderValue ? renderValue(undefined) : placeholder);
  const valueWords = typeof chosenOption?.label === 'string' ? chosenOption.label : chosenOption?.textValue;

  return (
    // The web's wrapper: style and any other prop go on it, the button and its list inside.
    <View style={ [{ alignSelf: 'flex-start', maxWidth: '100%' }, style] } { ...restProps }>
      <Pressable
        ref={ trigger }
        role="combobox"
        accessibilityLabel={ label }
        accessibilityValue={ valueWords ? { text: valueWords } : undefined }
        accessibilityState={ { expanded: open, disabled } }
        // The web's name for the same state (react-native-web writes aria-* only): open or shut, to a browser's screen reader.
        aria-expanded={ open }
        disabled={ disabled }
        onPress={ toggle }
        hitSlop={ finger ? { top: Math.max(0, (FINGER - m.height) / 2), bottom: Math.max(0, (FINGER - m.height) / 2) } : undefined }
        style={ (state) => {
          const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
          return [
            { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8, maxWidth: '100%', minHeight: m.height, paddingTop: m.padY, paddingBottom: m.padY, paddingLeft: 12, paddingRight: 8, borderWidth: 1, borderColor: colors['border-strong'], borderRadius: 8, backgroundColor: hovered && !disabled ? colors['surface-hover'] : colors.surface, opacity: disabled ? 0.5 : 1 },
            byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
          ] as StyleProp<ViewStyle>;
        } }
      >
        <View style={ { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0, flexShrink: 1, overflow: 'hidden' } }>
          { typeof shownValue === 'string' || typeof shownValue === 'number'
            ? <RNText numberOfLines={ 1 } style={ [words, chosenOption ? null : { color: colors['text-muted'] }] }>{ shownValue }</RNText>
            : shownValue }
        </View>
        <Chevron color={ colors.text } open={ open } />
      </Pressable>
      <Modal visible={ open } transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={ () => setOpen(false) } aria-label={ label }>
        <Pressable accessibilityLabel="Close the list" style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 } } onPress={ () => setOpen(false) } />
        <Animated.View
          // A listbox on the web (react-native-web); React Native's roles have none, a list is the nearest.
          role={ (Platform.OS === 'web' ? 'listbox' : 'list') as 'list' }
          aria-label={ label }
          onLayout={ (e) => setListWidth(e.nativeEvent.layout.width) }
          style={ [
            place,
            { borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface, boxShadow: '0 12px 32px rgba(0, 0, 0, 0.24)', overflow: 'hidden' },
            { opacity: shown, transform: [{ translateX: from + shift }, { translateY: shown.interpolate({ inputRange: [0, 1], outputRange: [-4, 0] }) }, { scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) }] },
          ] as StyleProp<ViewStyle> }
        >
          { /* The list's own height, uncut (its rows and the 1 edge at each end): what the flip and the room are worked out from. */ }
          <ScrollView contentContainerStyle={ { padding: 4 } } bounces={ false } onContentSizeChange={ (_width, height) => setListHeight(height + 2) }>
            { /* A group after anything has 4 above and a hairline over it; options with no group, none (as the web's). */ }
            { groups.map((group, g) => {
              if (!group.name) return <React.Fragment key={ `ungrouped-${g}` }>{ group.options.map(({ option, index }) => drawOption(option, index)) }</React.Fragment>;
              return (
                <View key={ group.name } role="group" aria-label={ group.name } style={ g === 0 ? null : { marginTop: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.border } }>
                  <RNText style={ [typeStyle('eyebrow', 0, fonts), { color: colors['text-muted'], paddingVertical: 4, paddingHorizontal: 8 }] }>{ group.name }</RNText>
                  { group.options.map(({ option, index }) => drawOption(option, index)) }
                </View>
              );
            }) }
          </ScrollView>
        </Animated.View>
      </Modal>
    </View>
  );
}
