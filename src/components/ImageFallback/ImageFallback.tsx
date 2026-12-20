import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import './ImageFallback.scss';

export type ImageFallbackSize = 'small' | 'medium' | 'large';

export interface ImageFallbackProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** What happened, in words: written under the icon, and the stand-in's name for screen readers. "Image not available" by default; say more where you know more ("Image not available (offline?)"). */
  label?: string;
  /** The icon alone, for a thumbnail too small for words. Screen readers still read `label`. */
  iconOnly?: boolean;
  /** The mark over the words: `image-off` (a picture with a slash) by default; `play` for a video whose first frame can't be drawn. */
  icon?: IconName;
  /** The icon 16, 20 or 32 and the words 12, 14 or 16. */
  size?: ImageFallbackSize;
  /** Custom class name. */
  className?: string;
}

/**
 * A picture's stand-in when it can't be shown: diagonal stripes, a picture
 * with a slash through it, and words in the text color, readable on any card
 * or tint. It fills the box the picture would have filled (give that box its
 * size), and screen readers read it as an image named by `label`. A video whose first frame can't be drawn takes the
 * same stripes with `icon="play"` and its own words ("Video"), so it reads as the same kind of stand-in.
 */
export default function ImageFallback({ label = 'Image not available', iconOnly = false, size = 'medium', icon = 'image-off', className, ...restProps }: ImageFallbackProps) {
  return (
    <span
      className={ classNames(className, 'image-fallback', CONSTANT.CLASS_PREFIX) }
      role="img"
      aria-label={ label }
      data-size={ size }
      data-icon-only={ iconOnly ? 'true' : undefined }
      { ...restProps }
    >
      <Icon name={ icon } className="image-fallback-icon" />
      { iconOnly ? null : <span className="image-fallback-label">{ label }</span> }
    </span>
  );
}
