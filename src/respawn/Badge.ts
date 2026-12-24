import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { badgeText } from '../components/Badge/badgeText';
import '../components/Badge/Badge.scss';

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning';

export interface BadgeProps extends ElementProps {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is). */
  max?: number;
  /** neutral: a quiet count after a label. accent, danger, success or warning: a filled count that asks to be seen. Pinned with no tone: danger; pinned and neutral: filled in the muted text colour. */
  tone?: BadgeTone;
  /** What the number means, for screen readers ("3 unread messages"). */
  label?: string;
  /** Something to pin the badge to, such as an Icon: it sits on the top-right corner, hidden while the count is 0. */
  children?: Child;
}


/** A number in a small pill, beside a label or pinned to an icon. Same markup as the React Badge. */
export default function Badge(props: BadgeProps): NurvusElement<HTMLSpanElement, BadgeProps> {
  return updatable(({ count, max = 99, tone, label, children, className, ...rest }: BadgeProps) => {
    const pinned = children !== undefined && children !== null && children !== false;
    const badge = () => spawn<HTMLSpanElement>({
      className: classNames(className, 'badge', CONSTANT.CLASS_PREFIX),
      'data-tone': tone ?? (pinned ? 'danger' : 'neutral'),
      'data-pinned': pinned || undefined,
      ...rest,
      tag: 'span',
      children: label
        ? [{ tag: 'span', 'aria-hidden': 'true', children: badgeText(count, max) }, { tag: 'span', className: classNames('badge-label', CONSTANT.CLASS_PREFIX), children: label }]
        : badgeText(count, max),
    });
    if (!pinned) return badge();
    return spawn<HTMLSpanElement>({
      tag: 'span',
      className: classNames('badge-anchor', CONSTANT.CLASS_PREFIX),
      children: count > 0 ? [children, badge()] : children,
    });
  }, props);
}
