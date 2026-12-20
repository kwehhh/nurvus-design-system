import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import type { IconName } from '../icons';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/ImageFallback/ImageFallback.scss';

export type ImageFallbackSize = 'small' | 'medium' | 'large';

export interface ImageFallbackProps extends ElementProps {
  /** What happened, in words: written under the icon, and the stand-in's name for screen readers. "Image not available" by default. */
  label?: string;
  /** The icon alone, for a thumbnail too small for words. Screen readers still read `label`. */
  iconOnly?: boolean;
  /** The mark over the words: `image-off` (a picture with a slash) by default; `play` for a video whose first frame can't be drawn. */
  icon?: IconName;
  /** The icon 16, 20 or 32 and the words 12, 14 or 16. */
  size?: ImageFallbackSize;
}

/** A picture's stand-in when it can't be shown: stripes, a picture with a slash, and words. Same markup as the React ImageFallback. */
export default function ImageFallback(props: ImageFallbackProps = {}): NurvusElement<HTMLSpanElement, ImageFallbackProps> {
  return updatable(({ label = 'Image not available', iconOnly = false, size = 'medium', icon = 'image-off', className, ...rest }: ImageFallbackProps) => spawn<HTMLSpanElement>({
    className: classNames(className, 'image-fallback', CONSTANT.CLASS_PREFIX),
    role: 'img',
    'aria-label': label,
    'data-size': size,
    ...(iconOnly ? { 'data-icon-only': 'true' } : {}),
    ...rest,
    tag: 'span',
    children: [
      Icon({ name: icon, className: 'image-fallback-icon' }),
      iconOnly ? null : { tag: 'span', className: 'image-fallback-label', children: label },
    ],
  }), props);
}
