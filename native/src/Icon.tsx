import { useContext } from 'react';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { iconNodes, iconWeight, type IconName } from './shared/icons';
import { ICON_DEFAULT_SIZE } from './shared/iconSize';
import { InheritContext, useNurvusTheme } from './theme';

export type { IconName };

/** Its own props, and a View's (testID, nativeID, onLayout), which go to the box round the drawing. */
export interface IconProps extends Omit<ViewProps, 'children' | 'style'> {
  /** Which icon (Foundations > Icons lists them all). */
  name: IconName;
  /**
   * Width and height. A number is pixels. Left out, the icon fits the words it sits beside: drawn as tall as a
   * capital letter (a 0.873em box, the web's own number). `1em` is a box as tall as the text size.
   */
  size?: number | string;
  /** Says what the icon means, for an icon that stands alone (screen readers read it). Leave it out when text beside it already says it. */
  label?: string;
  /** Line thickness in grid units (the grid is 24). Defaults to the icon's own: 2, or 1.5 for the tab set. */
  strokeWidth?: number;
  /** The line's colour. Defaults to the words' around it (a Button's), else the theme's text: the web's currentColor. */
  color?: string;
  /** React Native styles for the drawing's box. */
  style?: StyleProp<ViewStyle>;
}

const SHAPES = { path: Path, circle: Circle, rect: Rect } as const;

/** A length as px: 20, '20px', '1.25rem' (× 16), '1em' (× the text size around it). */
const toPx = (size: number | string, em: number): number => {
  if (typeof size === 'number') return size;
  const n = parseFloat(size);
  if (size.endsWith('rem')) return n * 16;
  if (size.endsWith('em')) return n * em;
  return n;
};

/**
 * An icon from the NURVUS set (its own shapes, src/icons.ts): drawn on a 24-unit grid with round 2-unit lines, in the
 * colour of the words around it. With no size it fits the words beside it: as tall as a capital letter. Decorative
 * unless you give it a label.
 */
export default function Icon({ name, size, label, strokeWidth = iconWeight(name), color, style, ...restProps }: IconProps) {
  const { colors } = useNurvusTheme();
  const inherited = useContext(InheritContext);
  const ink = color ?? inherited.color ?? colors.text;
  const px = toPx(size ?? ICON_DEFAULT_SIZE, inherited.text?.fontSize ?? 16);
  // Screen readers, with the web's names (React Native 0.76+ reads them: aria-hidden is iOS's accessibilityElementsHidden
  // and Android's no-hide-descendants), on a View round the drawing: react-native-svg would hand them to a browser's <svg>.
  const a11y = label ? { accessible: true, role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true };
  return (
    <View style={ [{ width: px, height: px }, style] } { ...a11y } { ...restProps }>
      <Svg
        viewBox="0 0 24 24"
        width={ px }
        height={ px }
        fill="none"
        stroke={ ink }
        strokeWidth={ strokeWidth }
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        { iconNodes(name).map(([tag, attrs], i) => {
          const Shape = SHAPES[tag];
          // A shape filled with currentColor on the web is filled with the line's colour here.
          const fill = attrs.fill === 'currentColor' ? ink : attrs.fill;
          const stroke = attrs.stroke === 'currentColor' ? ink : attrs.stroke;
          return <Shape key={ i } { ...(attrs as Record<string, string | number>) } { ...(fill !== undefined ? { fill: String(fill) } : null) } { ...(stroke !== undefined ? { stroke: String(stroke) } : null) } />;
        }) }
      </Svg>
    </View>
  );
}
