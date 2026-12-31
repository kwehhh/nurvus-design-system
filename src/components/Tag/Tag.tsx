import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import './Tag.scss';

export type TagTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type TagVariant = 'default' | 'code' | 'solid';
/** 'large': 28 tall in both looks, 12 at the sides, corners 8 (medium, the default: 22, or 24 for code, corners 6); 'small': 18, corners 4. */
export type TagSize = 'small' | 'medium' | 'large';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Color: neutral (muted text) or one of the theme's accent / status colors. */
  tone?: TagTone;
  /**
   * Look: `default`, a status or a label (new, preview, demo). `code`, a word of code, a tool or a tech stack
   * (TypeScript, React, SCSS): the mono face at 600 on a faint tint of the accent's fill, no edge, 24 tall; with a
   * status tone the tint is that tone's color. Its words are the text color, 4.5:1 on every tint in every theme. `solid`: filled with its tone.
   */
  variant?: TagVariant;
  /**
   * Size: `small` (18 tall), `medium` (22 tall, 24 for code; corners 6) or `large`, a roomier tag: 28 tall in both looks, 4 above and below
   * (6 for code, which has no edge) and 12 at the sides, corners 8. The words stay 12px. Sizes: metrics.json.
   */
  size?: TagSize;
  /** A small picture before the words, as tall as their capitals and 4 from them: an icon's name, or your own element. Hidden from screen readers: the words are the name. */
  icon?: IconName | React.ReactElement;
  /** The label. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * A small label for a status or a name ("new", "preview", "demo"), its corners 6. The text and
 * the border take the tone's theme color; the fill is a faint tint of it. `variant="code"` is
 * the look for code words: a tech stack, a file type. `size="large"` is a roomier tag, 28 tall, its corners 8.
 */
export default function Tag({
  tone = 'neutral',
  variant = 'default',
  size = 'medium',
  icon,
  children,
  className,
  ...restProps
}: TagProps) {
  // Only what differs from the default look and size is written, so a plain tag's markup is as it was.
  const look = {
    ...(variant !== 'default' ? { 'data-variant': variant } : null),
    ...(size !== 'medium' ? { 'data-size': size } : null),
  };
  return (
    <span
      className={ classNames(className, 'tag', CONSTANT.CLASS_PREFIX) }
      data-tone={ tone }
      { ...look }
      { ...restProps }
    >
      { icon ? <span className="tag-icon" aria-hidden="true" data-own={ typeof icon === 'string' ? undefined : '' } data-alone={ children === undefined || children === null || children === false || children === '' ? '' : undefined }>{ typeof icon === 'string' ? <Icon name={ icon } /> : icon }</span> : null }
      { children }
    </span>
  );
}
