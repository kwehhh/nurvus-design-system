import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { badgeText } from './badgeText';
import './Badge.scss';

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is), so it never grows past three characters. */
  max?: number;
  /** neutral: a quiet count after a label ("In progress 4"). accent, danger, success or warning: a filled count that asks to be seen (waiting, unread, done, held up). When it is pinned to something and you give no tone, it is danger; pinned and neutral, it is filled in the muted text colour. */
  tone?: BadgeTone;
  /** What the number means, for screen readers ("3 unread messages"), when nothing beside it says so. Read instead of the bare number. */
  label?: string;
  /** Something to pin the badge to, such as an Icon: the badge sits on its top-right corner and is hidden while the count is 0. Without it the badge sits in the line, after the text. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

export { badgeText };

/**
 * A number in a small pill: how many there are. Beside a label it is quiet
 * ("In progress 4", inside a Button or a ButtonGroup); pinned to an icon it is
 * filled, and says something is waiting ("Messages", with 2 on its corner).
 * Inside a primary Button a neutral badge turns over (the button's text color
 * as its fill), so it stays a pill on the accent.
 */
export default function Badge({
  count,
  max = 99,
  tone,
  label,
  children,
  className,
  ...restProps
}: BadgeProps) {
  const pinned = children !== undefined && children !== null;
  if (pinned && count <= 0) return <>{ children }</>;

  const badge = (
    <span
      className={ classNames(className, 'badge', CONSTANT.CLASS_PREFIX) }
      data-tone={ tone ?? (pinned ? 'danger' : 'neutral') }
      data-pinned={ pinned || undefined }
      { ...restProps }
    >
      { label ? (
        <>
          <span aria-hidden="true">{ badgeText(count, max) }</span>
          <span className={ classNames('badge-label', CONSTANT.CLASS_PREFIX) }>{ label }</span>
        </>
      ) : badgeText(count, max) }
    </span>
  );

  return pinned ? (
    <span className={ classNames('badge-anchor', CONSTANT.CLASS_PREFIX) }>
      { children }
      { badge }
    </span>
  ) : badge;
}
