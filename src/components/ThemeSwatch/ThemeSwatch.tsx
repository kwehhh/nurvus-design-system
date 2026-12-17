import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './ThemeSwatch.scss';

export type ThemeSwatchSize = 'small' | 'medium' | 'large';

export interface ThemeSwatchProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The theme to draw, by id ('paper'). Several draw a little fan of them: for "Surprise me", or "follows the device". Each theme's CSS must be loaded (`@nurvus/ui/themes/paper.css`, or `all.css`). */
  theme: string | string[];
  /** 32 × 24, 40 × 32 or 64 × 48. */
  size?: ThemeSwatchSize;
  /** What it shows, for a swatch with no theme name written beside it ("Paper"): screen readers read it as an image's name. Leave it out beside a name: the swatch is then hidden, so the name isn't read twice. */
  label?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A theme, drawn small: a page in that theme's own background, a card on it
 * and a dot of its accent, so a theme can be told apart before it is picked.
 * Each page carries `data-theme`, so it shows that theme's colors whatever
 * the page around it uses. Decorative unless `label`: the theme's name is
 * usually written beside it.
 */
export default function ThemeSwatch({ theme, size = 'medium', label, className, ...restProps }: ThemeSwatchProps) {
  const themes = Array.isArray(theme) ? theme : [theme];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <span className={ classNames(className, 'theme-swatch', CONSTANT.CLASS_PREFIX) } data-size={ size } data-count={ themes.length } { ...a11y } { ...restProps }>
      { themes.map((id, i) => (
        <span
          key={ `${id}-${i}` }
          className="theme-swatch-page"
          data-theme={ id }
          style={ themes.length > 1 ? { '--theme-swatch-i': i, '--theme-swatch-n': themes.length } as React.CSSProperties : undefined }
        >
          <span className="theme-swatch-card" />
          <span className="theme-swatch-ink" />
        </span>
      )) }
    </span>
  );
}
