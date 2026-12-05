import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { initialsOf } from './initials';
import './Avatar.scss';

export { initialsOf };

export type AvatarSize = 'small' | 'medium' | 'large';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Whose it is. Their initials show when there is no photo. */
  name: string;
  /** Their photo. If it is missing or fails to load, the initials show. */
  src?: string | null;
  /** 32, 48 or 64. */
  size?: AvatarSize;
  /** Say who it is to screen readers, for an avatar with no name written beside it. Off by default: the name is usually right there, and would be read twice. */
  labelled?: boolean;
  /** Custom class name. */
  className?: string;
}

/**
 * A person: their photo in a circle, or their initials when there is none, so
 * two people with one first name can still be told apart. Decorative unless
 * `labelled`: the name is usually written beside it.
 */
export default function Avatar({ name, src, size = 'medium', labelled = false, className, ...restProps }: AvatarProps) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src]);
  const a11y = labelled ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true };
  return (
    <span className={ classNames(className, 'avatar', CONSTANT.CLASS_PREFIX) } data-size={ size } { ...a11y } { ...restProps }>
      { src && !failed
        ? <img src={ src } alt="" onError={ () => setFailed(true) } />
        : initialsOf(name) }
    </span>
  );
}
