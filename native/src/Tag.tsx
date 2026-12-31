import React from 'react';
import { Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { TAG_CODE_TINT, TAG_CODE_TINTS, TAG_SOLID, TAG_SOLID_MIX, mix, seeThrough } from './color';
import tagMetrics from './shared/tagMetrics.json';
import { ICON_BESIDE_WORDS } from './shared/iconSize';
import { ownMark } from './ownMark';
import Icon from './Icon';
import type { IconName } from './shared/icons';
import { corner, face, useNurvusFonts, useNurvusTheme, type NurvusTheme } from './theme';

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type TagVariant = 'default' | 'code' | 'solid';
/** 'large': 28 tall in both looks, 12 at the sides, corners 8. As @nurvus/ui's Tag. */
/** 'small': 18 tall in every look, 4 at the sides, 11px words, corners 4: for a tag in a table's row or a line of small type. */
export type TagSize = 'small' | 'medium' | 'large';

export interface TagProps extends Omit<ViewProps, 'children'> {
  /** Color: neutral (muted text) or one of the theme's accent / status colors. */
  tone?: TagTone;
  /** Look: `default`, a status or a label; `code`, a word of code or a tech stack, in the mono face on a faint tint of the accent's fill (a status tone's own colour), no edge, 24 tall. As @nurvus/ui's Tag. */
  variant?: TagVariant;
  /** Size: `medium` (22 tall, 24 for code; corners 6) or `large`, a roomier tag: 28 tall in both looks, 12 at the sides, corners 8. As @nurvus/ui's Tag. */
  size?: TagSize;
  /** A small picture before the words, as tall as their capitals and 4 from them: an icon's name, or your own element. Hidden from screen readers: the words are the name. As @nurvus/ui's Tag. */
  icon?: IconName | React.ReactElement;
  /** The label. */
  children?: React.ReactNode;
  /** React Native styles for the tag, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Tag.scss's colours, as values. default: the tone at 45% for the edge and 10% for the fill, both see-through; the words
 * the tone mixed with a fifth of the text colour, so every tone keeps 4.5:1 on its own tint (and on a Panel's surface) in
 * every theme. code: no edge, the tone's tint (TAG_CODE_TINTS: accent-fill for neutral and accent) at TAG_CODE_TINT, the
 * words the text colour.
 */
function look(c: NurvusTheme['colors'], tone: TagTone, variant: TagVariant): { edge: string; fill: string; ink: string } {
  if (variant === 'code') {
    const tint = c[TAG_CODE_TINTS[tone] as keyof typeof c];
    return { edge: 'transparent', fill: seeThrough(tint, TAG_CODE_TINT), ink: c.text };
  }
  if (variant === 'solid') {
    // Tag.scss: the tone's fill and the words made for it (TAG_SOLID, tools/contrast.mjs).
    const [fillRole, onRole] = TAG_SOLID[tone];
    const all = c as unknown as Record<string, string>;
    return { edge: 'transparent', fill: fillRole === 'mix' ? mix(c.text, c.bg, TAG_SOLID_MIX) : all[fillRole] || all[tone], ink: all[onRole] || c.bg };
  }
  const color = tone === 'neutral' ? c['text-muted'] : c[tone];
  return { edge: seeThrough(color, 0.45), fill: seeThrough(color, 0.1), ink: mix(color, c.text, 0.8) };
}

/**
 * A small label for a status or a name ("new", "preview", "demo"), its corners 6. The text and
 * the border take the tone's theme color; the fill is a faint tint of it. `variant="code"` is
 * the look for code words: a tech stack, a file type. `size="large"` is a roomier tag, 28 tall, its corners 8.
 * Sizes: tagMetrics.json (Tag's metrics.json, copied).
 */
export default function Tag({ tone = 'neutral', variant = 'default', size = 'medium', icon, children, style, ...restProps }: TagProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const s = tagMetrics.sizes[size];
  const m = s.variants[variant];
  const { edge, fill, ink } = look(colors, tone, variant);
  const label: TextStyle = { fontSize: m.fontSize, lineHeight: m.lineHeight };
  return (
    <View
      style={ [
        {
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: m.paddingY,
          paddingHorizontal: m.paddingX,
          borderWidth: m.borderWidth,
          borderRadius: corner(s.radius, themeLook),
          borderColor: edge,
          backgroundColor: fill,
        },
        style,
      ] }
      { ...restProps }
    >
      { icon ? (
        <View aria-hidden style={ children === undefined || children === null ? null : { marginEnd: tagMetrics.iconGap } }>
          { typeof icon === 'string' ? <Icon name={ icon } size={ m.fontSize * ICON_BESIDE_WORDS.box } color={ ink } /> : ownMark(icon, ink) }
        </View>
      ) : null }
      <RNText numberOfLines={ 1 } style={ [label, face(variant === 'code' ? 'mono' : 'sans', String(m.fontWeight) as TextStyle['fontWeight'], fonts), { color: ink }] }>
        { children }
      </RNText>
    </View>
  );
}
