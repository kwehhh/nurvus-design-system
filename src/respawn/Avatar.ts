import classNames from 'classnames';
import CONSTANT from '../constants';
import { initialsOf } from '../components/Avatar/initials';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Avatar/Avatar.scss';

export type AvatarSize = 'small' | 'medium' | 'large';

export interface AvatarProps extends ElementProps {
  /** Whose it is. Their initials show when there is no photo. */
  name: string;
  /** Their photo. If it is missing or fails to load, the initials show. */
  src?: string | null;
  /** 32, 48 or 64. */
  size?: AvatarSize;
  /** Say who it is to screen readers, for an avatar with no name beside it. */
  labelled?: boolean;
}

/** A person's photo in a circle, or their initials. Same markup as the React Avatar. */
export default function Avatar(props: AvatarProps): NurvusElement<HTMLSpanElement, AvatarProps> {
  return updatable(({ name, src, size = 'medium', labelled = false, className, ...rest }: AvatarProps) => {
    const el = spawn<HTMLSpanElement>({
      className: classNames(className, 'avatar', CONSTANT.CLASS_PREFIX),
      'data-size': size,
      ...(labelled ? { role: 'img', 'aria-label': name } : { 'aria-hidden': 'true' }),
      ...rest,
      tag: 'span',
      children: src ? { tag: 'img', src, alt: '' } : initialsOf(name),
    });
    el.querySelector('img')?.addEventListener('error', () => { el.textContent = initialsOf(name); });
    return el;
  }, props);
}
