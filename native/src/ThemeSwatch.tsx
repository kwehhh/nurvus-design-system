import { View, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { THEMES, type ThemeId } from './shared/themes';
import { useNurvusTheme } from './theme';

export type ThemeSwatchSize = 'small' | 'medium' | 'large';

export interface ThemeSwatchProps extends Omit<ViewProps, 'children'> {
  /** The theme to draw, by id ('paper'). Several draw a little fan of them: for "Surprise me", or "follows the device". */
  theme: string | string[];
  /** 32 × 24, 40 × 32 or 64 × 48. */
  size?: ThemeSwatchSize;
  /** What it shows, for a swatch with no theme name written beside it ("Paper"): screen readers read it as an image's name. Leave it out beside a name: the swatch is then hidden, so the name isn't read twice. */
  label?: string;
  /** React Native styles for the swatch, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// ThemeSwatch.scss: a page in the theme's own background with its control edge (border-strong), a card (surface, its
// hairline border, 4 corners) top left, a dot of accent-fill bottom right; 32 × 24, 40 × 32 or 64 × 48 with 4, 8 or 12
// corners, the parts in percents so they keep their places at every size. Several: a fan from top left to bottom
// right, each page 60% wide and 75% tall, 4 corners (8 large), the first one under the rest. Each page shows its own
// theme's colours (NURVUS's theme data), whatever theme the app is in.
const SIZES: Record<ThemeSwatchSize, { w: number; h: number; r: number; fanR: number }> = {
  small: { w: 32, h: 24, r: 4, fanR: 4 },
  medium: { w: 40, h: 32, r: 8, fanR: 4 },
  large: { w: 64, h: 48, r: 12, fanR: 8 },
};
const pct = (n: number): DimensionValue => `${n}%`;

/**
 * A theme, drawn small: a page in that theme's own background, a card on it
 * and a dot of its accent, so a theme can be told apart before it is picked.
 * Decorative unless `label`: the theme's name is usually written beside it.
 */
export default function ThemeSwatch({ theme, size = 'medium', label, style, ...restProps }: ThemeSwatchProps) {
  const current = useNurvusTheme();
  const ids = Array.isArray(theme) ? theme : [theme];
  const s = SIZES[size];
  const n = ids.length;
  const a11y = label
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  return (
    <View style={ [{ width: s.w, height: s.h, flexShrink: 0 }, style] } { ...a11y } { ...restProps }>
      { ids.map((id, i) => {
        // A theme NURVUS doesn't have draws in the app's own (the web's would have no colours at all).
        const c = (THEMES[id as ThemeId] ?? current).colors;
        const place: ViewStyle = n > 1
          ? { top: pct((25 * i) / (n - 1)), left: pct((40 * i) / (n - 1)), width: '60%', height: '75%', borderRadius: s.fanR }
          : { top: 0, left: 0, right: 0, bottom: 0, borderRadius: s.r };
        return (
          <View key={ `${id}-${i}` } style={ [{ position: 'absolute', overflow: 'hidden', borderWidth: 1, borderColor: c['border-strong'], backgroundColor: c.bg }, place] }>
            <View style={ { position: 'absolute', top: '15.625%', left: '12.5%', width: '50%', height: '46.875%', borderWidth: 1, borderColor: c.border, borderRadius: 4, backgroundColor: c.surface } } />
            <View style={ { position: 'absolute', right: '12.5%', bottom: '15.625%', width: '27.5%', aspectRatio: 1, borderRadius: 9999, backgroundColor: c['accent-fill'] } } />
          </View>
        );
      }) }
    </View>
  );
}
