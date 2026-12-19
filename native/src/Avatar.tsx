import { useEffect, useState } from 'react';
import { Image, Text as RNText, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { initialsOf } from './shared/initials';
import { face, useNurvusFonts, useNurvusTheme } from './theme';

export { initialsOf };

export type AvatarSize = 'small' | 'medium' | 'large';

export interface AvatarProps extends Omit<ViewProps, 'children'> {
  /** Whose it is. Their initials show when there is no photo. */
  name: string;
  /** Their photo. If it is missing or fails to load, the initials show. */
  src?: string | null;
  /** 32, 48 or 64. */
  size?: AvatarSize;
  /** Say who it is to screen readers, for an avatar with no name written beside it. Off by default: the name is usually right there, and would be read twice. */
  labelled?: boolean;
  /** React Native styles for the circle, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// Avatar.scss: a circle on the spacing scale (32, 48, 64) with its initials at 13, 16 and 22, a hairline edge so a
// pale photo doesn't melt into the page, the initials in the muted text at 600, on the surface colour.
const SIZES: Record<AvatarSize, { side: number; font: number }> = {
  small: { side: 32, font: 13 },
  medium: { side: 48, font: 16 },
  large: { side: 64, font: 22 },
};

/**
 * A person: their photo in a circle, or their initials when there is none, so
 * two people with one first name can still be told apart. Decorative unless
 * `labelled`: the name is usually written beside it.
 */
export default function Avatar({ name, src, size = 'medium', labelled = false, style, ...restProps }: AvatarProps) {
  const { colors } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const { side, font } = SIZES[size];
  const a11y = labelled
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: name }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  return (
    <View
      style={ [
        { width: side, height: side, borderRadius: side / 2, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
        style,
      ] }
      { ...a11y }
      { ...restProps }
    >
      { src && !failed
        ? <Image source={ { uri: src } } onError={ () => setFailed(true) } style={ { width: '100%', height: '100%' } } resizeMode="cover" />
        : <RNText style={ [face('sans', '600', fonts), { fontSize: font, lineHeight: font, color: colors['text-muted'] }] }>{ initialsOf(name) }</RNText> }
    </View>
  );
}
