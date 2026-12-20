import { useId } from 'react';
import { Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import Icon, { type IconName } from './Icon';
import { seeThrough } from './color';
import { face, useNurvusFonts, useNurvusTheme } from './theme';

export type ImageFallbackSize = 'small' | 'medium' | 'large';

export interface ImageFallbackProps extends Omit<ViewProps, 'children'> {
  /** What happened, in words: written under the icon, and the stand-in's name for screen readers. "Image not available" by default; say more where you know more ("Image not available (offline?)"). */
  label?: string;
  /** The icon alone, for a thumbnail too small for words. Screen readers still read `label`. */
  iconOnly?: boolean;
  /** The mark over the words: `image-off` (a picture with a slash) by default; `play` for a video whose first frame can't be drawn. */
  icon?: IconName;
  /** The icon 16, 20 or 32 and the words 12, 14 or 16. */
  size?: ImageFallbackSize;
  /** React Native styles for the stand-in, after NURVUS's (give the box the picture's size, or let it fill its parent). */
  style?: StyleProp<ViewStyle>;
}

// ImageFallback.scss: fills the box the picture would have filled; diagonal stripes, 8 of the text colour at 5% then 8
// clear, running top-left to bottom-right (the web's repeating-linear-gradient at 45deg; drawn here as an SVG pattern,
// React Native has no gradients); the image-off icon over words in the text colour at 600, centred, 8 apart and 8 in.
// Small: icon 16, words 12/16, 4 apart and 4 in. Large: icon 32, words 16/24, 12 apart and 16 in.
const SIZES: Record<ImageFallbackSize, { icon: number; font: number; line: number; gap: number; pad: number }> = {
  small: { icon: 16, font: 12, line: 16, gap: 4, pad: 4 },
  medium: { icon: 20, font: 14, line: 20, gap: 8, pad: 8 },
  large: { icon: 32, font: 16, line: 24, gap: 12, pad: 16 },
};

/**
 * A picture's stand-in when it can't be shown: diagonal stripes, a picture
 * with a slash through it, and words in the text color, readable on any card
 * or tint. It fills the box the picture would have filled (give that box its
 * size), and screen readers read it as an image named by `label`.
 */
export default function ImageFallback({ label = 'Image not available', iconOnly = false, size = 'medium', icon = 'image-off', style, ...restProps }: ImageFallbackProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const s = SIZES[size];
  const stripes = `nv-stripes-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={ label }
      style={ [{ flexGrow: 1, flexShrink: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: s.gap, padding: s.pad, overflow: 'hidden' }, style] }
      { ...restProps }
    >
      { /* The stripes: a background (the web's is CSS), behind the icon and words. testID marks it for the look check. */ }
      <View testID="nurvus-background" style={ { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } }>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={ stripes } patternUnits="userSpaceOnUse" width={ 16 } height={ 16 } patternTransform="rotate(-45)">
            <Rect x={ 0 } y={ 0 } width={ 8 } height={ 16 } fill={ seeThrough(colors.text, 0.05) } />
          </Pattern>
        </Defs>
        <Rect x={ 0 } y={ 0 } width="100%" height="100%" fill={ `url(#${stripes})` } />
      </Svg>
      </View>
      <Icon name={ icon } size={ s.icon } color={ colors.text } />
      { iconOnly ? null : (
        <RNText importantForAccessibility="no" style={ [face('sans', '600', fonts), { fontSize: s.font, lineHeight: s.line, color: colors.text, textAlign: 'center', maxWidth: '100%' }] }>{ label }</RNText>
      ) }
    </View>
  );
}
