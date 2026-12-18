import React from 'react';
import { ActivityIndicator, Pressable, Text as RNText, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { GHOST_MIX, GHOST_TONE_INK, INK_MIX, PRESS_MIX, mix, opposite, seeThrough } from './color';
import Icon from './Icon';
import { iconAlone } from './shared/iconAlone';
import { iconLook } from './shared/iconLook';
import type { IconName } from './shared/icons';
import metrics from './shared/metrics.json';
import { InheritContext, face, useNurvusFonts, useNurvusTheme, type NurvusTheme } from './theme';

export type ButtonSize = 'extra-large' | 'large' | 'medium' | 'small' | 'mini';
export type ButtonType = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonTone = 'default' | 'accent' | 'muted' | 'danger' | 'ink';
export type ButtonShape = 'default' | 'round';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Size of the button. */
  size?: ButtonSize;
  /** Look: primary (filled with the accent; `tone="ink"` fills it with the text color), secondary (quiet), ghost (no fill until hovered or pressed: a link that stands alone, a toolbar, a Cancel) or danger (filled red, white words: removes or deletes something). */
  type?: ButtonType;
  /** An icon before the label, from the NURVUS set. An action that adds something leads with `add` (+ Add Photo, + Create Run). An icon with no label is a square button, named by its accessibilityLabel. */
  icon?: IconName;
  /** With ghost: the words' color (`accent`, `muted`, `danger`). With primary: `ink`, the fill in the text color and the words in the page's. As @nurvus/ui's Button. */
  tone?: ButtonTone;
  /** `round`: corners of half its height: a circle for an icon alone, a pill with words. For buttons that float over a photo or a map. */
  shape?: ButtonShape;
  /** With ghost and words: its words line up with the text above and below it; the padding hangs outside the line. Ignored on other types and on an icon alone. */
  flush?: boolean;
  /** An icon alone drawn larger than its size's own (16, or 20 on the two big ones), in px. Its line stays 2px and its square stays its size's. Ignored with a label. */
  iconSize?: number;
  /** Content to render inside the button: its words, a Badge. */
  children?: React.ReactNode;
  /** Working: for an action that waits on a server. The button keeps its exact size, its words fade out and a spinner in their color turns in their place; presses are ignored and screen readers hear that it is busy. */
  loading?: boolean;
  /** React Native styles for the button, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

type State = 'rest' | 'hover' | 'pressed';
type Look = { fill: string; ink: string };

/** Button.scss's colours, as values: the fill and the words' colour at rest, under the pointer, and pressed. */
function look(c: NurvusTheme['colors'], type: ButtonType, tone: ButtonTone, iconOnly: boolean, state: State, disabled: boolean): Look {
  const s = disabled ? 'rest' : state;
  if (type === 'primary' && tone === 'ink') {
    return { fill: s === 'rest' ? c.text : mix(c.text, c.bg, INK_MIX[s === 'hover' ? 'hover' : 'pressed']), ink: c.bg };
  }
  if (type === 'primary' || type === 'danger') {
    const [fill, on] = type === 'primary' ? [c['accent-fill'], c['on-accent']] : [c['danger-fill'], c['on-danger']];
    return { fill: s === 'rest' ? fill : mix(fill, opposite(on), PRESS_MIX[s === 'hover' ? 'hover' : 'pressed']), ink: on };
  }
  if (type === 'secondary') {
    // Button.scss: the text at 8%, 14% under the pointer, 20% pressed.
    return { fill: seeThrough(c.text, { rest: 0.08, hover: 0.14, pressed: 0.2 }[s]), ink: c.text };
  }
  // ghost
  const ink = tone === 'accent' ? c.accent : tone === 'danger' ? c.danger : tone === 'muted' ? (iconOnly ? c['text-subtle'] : c['text-muted']) : c.text;
  if (s === 'rest') return { fill: 'transparent', ink };
  const step = s === 'hover' ? 'hover' : 'pressed';
  if (tone === 'accent' || tone === 'danger') {
    const hue = tone === 'accent' ? c.accent : c.danger;
    return { fill: seeThrough(hue, GHOST_MIX[step]), ink: mix(hue, c.text, GHOST_TONE_INK[step]) };
  }
  return { fill: seeThrough(c.text, GHOST_MIX[step]), ink };
}

/**
 * A button: NURVUS's sizes (metrics.json), looks and tones, drawn with Pressable. Any other prop (onPress, disabled,
 * accessibilityLabel) goes on the Pressable. Its content is a row, 8 apart: a leading icon, the label, and a Badge if
 * it counts something ("In progress 4"). A medium or small button is still 44 tall to the finger (hitSlop), as the web's.
 */
export default function Button({
  children,
  size = 'medium',
  type = 'primary',
  icon,
  loading = false,
  tone = 'default',
  shape = 'default',
  iconSize,
  flush = false,
  disabled,
  style,
  ...restProps
}: ButtonProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const m = metrics.sizes[size];
  const iconOnly = !!icon && iconAlone(children);
  const label: TextStyle = { fontSize: m.fontSize, lineHeight: m.lineHeight, ...face('sans', String(m.fontWeight) as TextStyle['fontWeight'], fonts) };
  const leading = icon ? iconLook(size, iconOnly ? iconSize : undefined) : null;
  const reach = Math.max(0, (metrics.fingerTarget - m.height) / 2);

  return (
    <Pressable
      disabled={ disabled || loading }
      accessibilityRole="button"
      accessibilityState={ { disabled: !!disabled, busy: loading } }
      hitSlop={ size === 'medium' || size === 'small' ? { top: reach, bottom: reach } : undefined }
      { ...restProps }
      style={ (state) => {
        const { pressed, hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
        const { fill } = look(colors, type, tone, iconOnly, pressed ? 'pressed' : hovered ? 'hover' : 'rest', !!disabled);
        return [
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: metrics.gap,
            height: m.height,
            borderRadius: shape === 'round' ? m.height / 2 : m.radius,
            paddingHorizontal: iconOnly ? 0 : m.paddingX,
            ...(iconOnly ? { width: m.height } : null),
            ...(flush && type === 'ghost' && !iconOnly ? { marginHorizontal: -m.paddingX } : null),
            backgroundColor: fill,
            opacity: disabled ? 0.5 : 1,
          },
          // A keyboard's focus on the web (react-native-web): the accent ring, 2 out, as :focus-visible.
          focused ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null,
          style,
        ];
      } }
    >
      { (state) => {
        const { pressed, hovered } = state as typeof state & { hovered?: boolean };
        const { ink } = look(colors, type, tone, iconOnly, pressed ? 'pressed' : hovered ? 'hover' : 'rest', !!disabled);
        const words = loading ? 'transparent' : ink;
        return (
          <InheritContext.Provider value={ { color: words, text: label, badge: type === 'primary' ? (tone === 'ink' ? 'on-ink' : 'on-primary') : undefined } }>
            { icon && leading ? <Icon name={ icon } size={ leading.size } strokeWidth={ leading.strokeWidth } color={ words } /> : null }
            { React.Children.map(children, (child) => {
              if (typeof child === 'number') return <RNText style={ [label, { color: words }] }>{ child }</RNText>;
              if (typeof child !== 'string') return child;
              // The web's spaces: runs become one, and none at either end ("In progress " before a Badge), as a
              // browser lays out words beside other parts in a row.
              const text = child.replace(/\s+/g, ' ').trim();
              return text ? <RNText style={ [label, { color: words }] }>{ text }</RNText> : null;
            }) }
            { loading ? (
              <View style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' } }>
                <ActivityIndicator size="small" color={ ink } />
              </View>
            ) : null }
          </InheritContext.Provider>
        );
      } }
    </Pressable>
  );
}
