import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import '../components/Tag/Tag.scss';

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type TagVariant = 'default' | 'code' | 'solid';
/** 'large': 28 tall in both looks, 12 at the sides, corners 8. As the React Tag. */
/** 'small': 18 tall in every look, 4 at the sides, 11px words, corners 4: for a tag in a table's row or a line of small type. */
export type TagSize = 'small' | 'medium' | 'large';

export interface TagProps extends ElementProps {
  /** Color: neutral (muted text) or one of the theme's accent / status colors. */
  tone?: TagTone;
  /** Look: `default`, a status or a label; `code`, a word of code or a tech stack, in the mono face on a faint tint. As the React Tag. */
  variant?: TagVariant;
  /** Size: `medium` (the default) or `large`, a roomier tag: 28 tall in both looks, 12 at the sides, corners 8. As the React Tag. */
  size?: TagSize;
  /** A small picture before the words, as tall as their capitals and 4 from them: an icon's name, or your own element. As the React Tag. */
  icon?: IconName | Node;
  /** The label. */
  children?: Child;
}

/** A small label for a status or a name ("new", "preview", "demo"), its corners 6; `variant: 'code'` for code words, `'solid'` for a filled chip; `size: 'large'` for a roomier one, `'small'` (18 tall) for one in a table's row. */
export default function Tag(props: TagProps = {}): NurvusElement<HTMLSpanElement, TagProps> {
  return updatable(({ tone = 'neutral', variant = 'default', size = 'medium', icon, children, className, ...rest }: TagProps) => spawn<HTMLSpanElement>({
    className: classNames(className, 'tag', CONSTANT.CLASS_PREFIX),
    'data-tone': tone,
    ...(variant !== 'default' ? { 'data-variant': variant } : null),
    ...(size !== 'medium' ? { 'data-size': size } : null),
    ...rest,
    tag: 'span',
    children: icon ? [spawn({ tag: 'span', className: 'tag-icon', 'aria-hidden': 'true', ...(typeof icon === 'string' ? null : { 'data-own': '' }), ...(children === undefined || children === null || children === false || children === '' ? { 'data-alone': '' } : null), children: typeof icon === 'string' ? Icon({ name: icon }) : icon }), children] : children,
  }), props);
}
