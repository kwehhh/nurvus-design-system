import React, { useId, useState } from 'react';
import { Platform, Pressable, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Collapse from './Collapse';
import Icon from './Icon';
import type { IconName } from './shared/icons';
import metrics from './shared/dividerMetrics.json';
import buttonMetrics from './shared/metrics.json';
import motion from './shared/motion.json';
import Wings from './Wings';
import { byKeys } from './byKeys';
import { seeThrough } from './color';
import { ownMark } from './ownMark';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';

export type DividerSpacing = 16 | 32;
export type DividerVariant = 'solid' | 'dashed';
export type DividerLabelAlign = 'start' | 'center' | 'inset';

export interface DividerProps extends Omit<ViewProps, 'children'> {
  /** Room above and below the rule: 32 between sections (Spacing: "sections"), 16 between groups inside one. */
  spacing?: DividerSpacing;
  /**
   * Words at the rule's start, the rule running on after them: where a stream of things changes day, or group
   * ("Thursday, December 4"). Screen readers hear them as the separator's name.
   */
  label?: string;
  /**
   * Where the label sits: at the start (a group's name), centred with the rule on both sides (a choice: "or"), or
   * inset: set into the line, a short piece of rule (24) before the words and the rest after.
   */
  labelAlign?: DividerLabelAlign;
  /** The rule: solid, or dashed (dashes 4 long, 4 apart) for a lighter break, such as an optional part of the thing above. */
  variant?: DividerVariant;
  /** With a label, a small picture before the words: an icon's name, or your own element (an app's mark), 16 tall. Hidden from screen readers: the words are the name. */
  icon?: IconName | React.ReactElement;
  /**
   * With a label, something small after the words, 8 from them: a count, a Tag. In the button that folds it sits before
   * the chevron and is part of the button's name, so it is never a control of its own. As @nurvus/ui's.
   */
  trailing?: React.ReactNode;
  /**
   * With a label, one small control at the row's end, after the rule and 8 from it: an icon-alone ghost Button, a Tag,
   * a short text Button. Centred on the rule; the row is no taller for it. A control of its own: it names itself and
   * stays while the section is folded. As @nurvus/ui's.
   */
  end?: React.ReactNode;
  /**
   * Something small set into the middle of the line, the rule on both sides of it and 8 from it (dividerMetrics.json,
   * centerGap): a stepper, a Tag, a short text Button. Never over the label or the end; words in it (a string) are cut
   * with an ellipsis on a narrow row, and it never wraps. With or without a label, an end, a fold and dashes; with it
   * the label is at the start. A control of its own. As @nurvus/ui's.
   */
  center?: React.ReactNode;
  /**
   * With a label, the label is a button with a chevron that folds what the Divider holds (its children) under the line,
   * and opens it again: a section a person can put away. Screen readers hear a button named by the label, expanded or
   * collapsed; folded, what it held is off the screen and out of their path.
   */
  collapsible?: boolean;
  /** With collapsible, whether the section shows, when you hold it (pair with onToggle). */
  open?: boolean;
  /** With collapsible, whether the section starts open when the Divider holds it itself. */
  defaultOpen?: boolean;
  /** With collapsible, called with the new state when the button is pressed. */
  onToggle?: (open: boolean) => void;
  /** With collapsible, the section that folds under the line. It starts 12 under it. */
  children?: React.ReactNode;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// The fold's curve, the web's own (motion.json, fold.section); its time is Collapse's 0.3s, the same number.
/** The caption line the words stand on: the row's height. */
const LINE = 20;
const FOLD_EASE = motion.fold.section.easing as unknown as readonly [number, number, number, number];

/**
 * A piece of rule: a hairline, or dashes 4 long and 4 apart (Divider's metrics.json), as wide as it is given. The
 * dashes are small boxes in a row, cut at the rule's end: the same on every phone (a dashed border is drawn as each
 * system likes).
 */
function Rule({ dashed, color, width }: { dashed: boolean; color: string; width?: number }) {
  const [wide, setWide] = useState(width ?? 0);
  const box: ViewStyle = width === undefined ? { flex: 1 } : { width, flexShrink: 0 };
  if (!dashed) return <View testID="nurvus-divider-rule" style={ [box, { height: 1, backgroundColor: color }] } />;
  const dashes = Math.ceil(wide / (metrics.dash + metrics.dashGap));
  return (
    <View
      testID="nurvus-divider-rule"
      style={ [box, { height: 1, flexDirection: 'row', gap: metrics.dashGap, overflow: 'hidden' }] }
      onLayout={ (e) => setWide(e.nativeEvent.layout.width) }
    >
      { Array.from({ length: dashes }, (_, i) => <View key={ i } style={ { width: metrics.dash, height: 1, flexShrink: 0, backgroundColor: color } } />) }
    </View>
  );
}

// Divider.scss: a 1 hairline in the border colour, as wide as where it is put, with its room above and below (32, or
// 16). With a label: the words in caption (14/20), medium, muted, then the rule running on, 12 between; centred, the
// rule on both sides; inset, 24 of rule before the words. An icon is 16, 8 before the words. Dashed: dashes 4 long, 4
// apart. Collapsible: the label is a button with the wings 8 after the words (a 16 box); the section folds under the
// line (Collapse, 0.3s) and starts 12 under it. The numbers are shared/dividerMetrics.json, the web's own file.
/**
 * A rule between two things that are not the same kind of thing: sections
 * whose only other separator is space, where space has not been enough. Not
 * between the rows of a list: a rule under every row turns a list into a
 * table. Screen readers say "separator"; with a label, a separator named by
 * it (the drawn words are hidden from them, so they are heard once). With
 * collapsible, the label is a button that folds the section under the line.
 */
export default function Divider({
  spacing = 32,
  label,
  labelAlign = 'start',
  variant = 'solid',
  icon,
  trailing,
  end,
  center,
  collapsible = false,
  open,
  defaultOpen = true,
  onToggle,
  children,
  style,
  ...restProps
}: DividerProps) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const contentId = useId();
  const [own, setOwn] = useState(defaultOpen);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const shown = open ?? own;
  const room = spacing === 16 ? 16 : 32;
  const dashed = variant === 'dashed';
  // Dashes are drawn from the words' colour at 80% (dividerMetrics.json, dashInk), a hairline in the border colour.
  const ruleInk = dashed ? seeThrough(colors['text-muted'], metrics.dashInk / 100) : colors.border;
  // center: what is set into the middle of the line, as tall as the line's 20 and centring what it holds (a 32 box
  // hangs 6 over the line, as the end control's). Words given as a string are a muted caption on one line, cut with an
  // ellipsis when the row is too narrow for them.
  const middle = center === undefined || center === null || center === false || center === '' ? null : (
    <View testID="nurvus-divider-center" style={ { flexShrink: 1, minWidth: 0, height: LINE, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, overflow: 'visible' } }>
      { typeof center === 'string' || typeof center === 'number'
        ? <RNText numberOfLines={ 1 } style={ [typeStyle('caption', 0, fonts), face('sans', '500', fonts), { color: colors['text-muted'], flexShrink: 1 }] }>{ center }</RNText>
        : center }
    </View>
  );
  // A side of a row with a middle: it grows into the room there is and is never narrower than what it holds.
  const side = (gap: number): ViewStyle => ({ flexGrow: 1, flexShrink: 0, flexBasis: 'auto', flexDirection: 'row', alignItems: 'center', gap });
  if (label) {
    const rule = <Rule dashed={ dashed } color={ ruleInk } />;
    const before = labelAlign === 'center' ? rule : labelAlign === 'inset' ? <Rule dashed={ dashed } color={ ruleInk } width={ metrics.inset } /> : null;
    // As a muted ghost Button's: the words keep their colour; the box takes the wash.
    const ink = colors['text-muted'];
    const picture = icon ? (
      <View aria-hidden style={ { flexShrink: 0, alignItems: 'center', justifyContent: 'center' } }>
        { typeof icon === 'string' ? <Icon name={ icon } size={ metrics.iconSize } color={ ink } /> : ownMark(icon, ink) }
      </View>
    ) : null;
    const words = <RNText aria-hidden={ collapsible ? undefined : true } style={ [typeStyle('caption', 0, fonts), face('sans', '500', fonts), { color: ink, flexShrink: 0 }] }>{ label }</RNText>;
    const after = trailing === undefined || trailing === null || trailing === false || trailing === '' ? null : (
      typeof trailing === 'string' || typeof trailing === 'number'
        ? <RNText style={ [typeStyle('caption', 0, fonts), face('sans', '400', fonts), { color: ink, flexShrink: 0, fontVariant: ['tabular-nums'] }] }>{ trailing }</RNText>
        : <View style={ { flexShrink: 0 } }>{ trailing }</View>
    );
    // end: one small control after the rule, 8 from it (dividerMetrics.json, endGap), as tall as the line's 20 and
    // centring what it holds, so a 32 box hangs 6 over the line and the row is no taller.
    const last = end === undefined || end === null || end === false || end === '' ? null : (
      <View testID="nurvus-divider-end" style={ { flexShrink: 0, height: LINE, alignItems: 'center', justifyContent: 'center', overflow: 'visible' } }>{ end }</View>
    );
    // The button is a small ghost Button's box (32 tall, 12 at the sides, corners 10), drawn over the line's 20; it
    // answers a press 44 tall, reaching into the room above and below. The rule stops 8 from the box.
    const small = buttonMetrics.sizes.small;
    const reach = (metrics.fingerTarget - small.height) / 2;
    const atStart = labelAlign === 'start' || middle !== null;
    const toggle = collapsible ? (
      <Pressable
        testID="nurvus-divider-toggle"
        role="button"
        aria-expanded={ shown }
        aria-controls={ Platform.OS === 'web' ? contentId : undefined }
        hitSlop={ { top: reach, bottom: reach } }
        onPress={ () => { if (open === undefined) setOwn(!shown); onToggle?.(!shown); } }
        onFocus={ () => setFocused(true) }
        onBlur={ () => setFocused(false) }
        onHoverIn={ () => setHovered(true) }
        onHoverOut={ () => setHovered(false) }
        style={ ({ pressed }) => [
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: metrics.chevronGap,
            flexShrink: 0,
            height: small.height,
            marginVertical: (LINE - small.height) / 2,
            marginStart: atStart ? -small.paddingX : 0,
            paddingHorizontal: small.paddingX,
            borderRadius: corner(small.radius, look),
            backgroundColor: pressed ? seeThrough(colors.text, 0.14) : hovered ? seeThrough(colors.text, 0.08) : 'transparent',
          },
          byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
        ] }
      >
        { picture }
        { words }
        { after }
        <Wings open={ shown } color={ ink } style={ { width: metrics.chevronBox, height: metrics.chevronBox } } />
      </Pressable>
    ) : null;
    // center: the start (the words or the button that folds, then a piece of rule), what is set into the middle, and
    // the end (a piece of rule, then the end control). The two sides share the room the middle leaves, so it is at
    // the middle of that room; a side is never narrower than what it holds, so the middle is never over it.
    if (middle !== null) {
      const row = (
        <View style={ { flexDirection: 'row', alignItems: 'center', gap: metrics.centerGap } }>
          { collapsible ? (
            <View style={ side(metrics.toggleGap) }>{ toggle }{ rule }</View>
          ) : (
            <View accessible role="separator" aria-label={ label } style={ side(metrics.labelGap) }>
              { picture ? <View style={ { marginEnd: metrics.iconGap - metrics.labelGap } }>{ picture }</View> : null }
              { words }
              { after ? <View style={ { marginStart: metrics.trailingGap - metrics.labelGap } }>{ after }</View> : null }
              { rule }
            </View>
          ) }
          { middle }
          <View style={ side(metrics.endGap) }>{ rule }{ last }</View>
        </View>
      );
      if (!collapsible) return <View testID="nurvus-divider" style={ [{ alignSelf: 'stretch', marginVertical: room }, style] } { ...restProps }>{ row }</View>;
      return (
        <View testID="nurvus-divider" style={ [{ alignSelf: 'stretch', marginVertical: room }, style] } { ...restProps }>
          { row }
          <Collapse open={ shown } easing={ FOLD_EASE } nativeID={ contentId } role="group" aria-label={ label }>
            <View style={ { paddingTop: metrics.contentAbove } }>{ children }</View>
          </Collapse>
        </View>
      );
    }
    if (collapsible) {
      return (
        <View testID="nurvus-divider" style={ [{ alignSelf: 'stretch', marginVertical: room }, style] } { ...restProps }>
          <View style={ { flexDirection: 'row', alignItems: 'center', gap: metrics.toggleGap } }>
            { before }
            { toggle }
            { rule }
            { last }
          </View>
          <Collapse open={ shown } easing={ FOLD_EASE } nativeID={ contentId } role="group" aria-label={ label }>
            <View style={ { paddingTop: metrics.contentAbove } }>{ children }</View>
          </Collapse>
        </View>
      );
    }
    // With an end the separator is the row's first part and the control stands beside it: what a separator holds is
    // not read, so a control cannot be inside one.
    if (last) {
      return (
        <View testID="nurvus-divider" style={ [{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: metrics.endGap, marginVertical: room }, style] } { ...restProps }>
          <View accessible role="separator" aria-label={ label } style={ { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: metrics.labelGap } }>
            { before }
            { picture ? <View style={ { marginEnd: metrics.iconGap - metrics.labelGap } }>{ picture }</View> : null }
            { words }
            { after ? <View style={ { marginStart: metrics.trailingGap - metrics.labelGap } }>{ after }</View> : null }
            { rule }
          </View>
          { last }
        </View>
      );
    }
    return (
      <View
        accessible
        role="separator"
        aria-label={ label }
        testID="nurvus-divider"
        style={ [{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: metrics.labelGap, marginVertical: room }, style] }
        { ...restProps }
      >
        { before }
        { picture ? <View style={ { marginEnd: metrics.iconGap - metrics.labelGap } }>{ picture }</View> : null }
        { words }
        { after ? <View style={ { marginStart: metrics.trailingGap - metrics.labelGap } }>{ after }</View> : null }
        { rule }
      </View>
    );
  }
  if (middle !== null) {
    const piece = <Rule dashed={ dashed } color={ ruleInk } />;
    return (
      <View testID="nurvus-divider" style={ [{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: metrics.centerGap, marginVertical: room }, style] } { ...restProps }>
        <View accessible role="separator" style={ side(0) }>{ piece }</View>
        { middle }
        <View style={ side(0) }>{ piece }</View>
      </View>
    );
  }
  if (dashed) {
    return (
      <View role="separator" testID="nurvus-divider" style={ [{ alignSelf: 'stretch', flexDirection: 'row', height: 1, marginVertical: room }, style] } { ...restProps }>
        <Rule dashed color={ ruleInk } />
      </View>
    );
  }
  return (
    <View
      role="separator"
      testID="nurvus-divider"
      style={ [{ alignSelf: 'stretch', height: 1, marginVertical: room, borderTopWidth: 1, borderTopColor: colors.border }, style] }
      { ...restProps }
    />
  );
}
