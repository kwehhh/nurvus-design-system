import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/ThemeSwatch/ThemeSwatch.scss';

export type ThemeSwatchSize = 'small' | 'medium' | 'large';

export interface ThemeSwatchProps extends ElementProps {
  /** The theme to draw, by id; several draw a little fan of them. Each theme's CSS must be loaded. */
  theme: string | string[];
  /** 32 × 24, 40 × 32 or 64 × 48. */
  size?: ThemeSwatchSize;
  /** What it shows, for a swatch with no theme name beside it; screen readers read it as an image's name. */
  label?: string;
}

/** A theme, drawn small: its page, a card and a dot of its accent. Same markup as the React ThemeSwatch. */
export default function ThemeSwatch(props: ThemeSwatchProps): NurvusElement<HTMLSpanElement, ThemeSwatchProps> {
  return updatable(({ theme, size = 'medium', label, className, ...rest }: ThemeSwatchProps) => {
    const themes = Array.isArray(theme) ? theme : [theme];
    return spawn<HTMLSpanElement>({
      className: classNames(className, 'theme-swatch', CONSTANT.CLASS_PREFIX),
      'data-size': size,
      'data-count': String(themes.length),
      ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }),
      ...rest,
      tag: 'span',
      children: themes.map((id, i) => ({
        tag: 'span',
        className: 'theme-swatch-page',
        'data-theme': id,
        style: themes.length > 1 ? { '--theme-swatch-i': String(i), '--theme-swatch-n': String(themes.length) } : undefined,
        children: [{ tag: 'span', className: 'theme-swatch-card' }, { tag: 'span', className: 'theme-swatch-ink' }],
      })),
    });
  }, props);
}
