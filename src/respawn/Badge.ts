import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Style } from './spawn';
import { updatable, NurvusElement } from './update';
import { badgeText, moreLabel } from '../components/Badge/badgeText';
import { rollingParts } from './RollingNumber';
import { ROLLING_MS } from '../rollingNumber';
import motion from '../styles/motion.json';
import '../components/Badge/Badge.scss';

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning' | 'info';

export interface BadgeProps extends ElementProps {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is). */
  max?: number;
  /** neutral: a quiet count after a label. accent, danger, success, warning or info: a filled count that asks to be seen. Pinned with no tone: danger; pinned and neutral: filled in the muted text colour. */
  tone?: BadgeTone;
  /** A fill of your own, any CSS colour, in place of a tone's. Its number is drawn in white, in every theme (a fixed fill needs a fixed colour on it, where a tone's changes with the theme), so choose a fill that reads 4.5:1 against white. */
  color?: string;
  /** What the number means, for screen readers ("3 unread messages"). */
  label?: string;
  /** The count is how many more there are than are shown: it reads "+2", is said as "2 more" unless you give a `label`, and is hidden at 0. */
  more?: boolean;
  /** For sitting on a picture or any busy surface: filled in the text colour, 24 tall, ringed, 8 in from the bottom-right corner of the box that holds it (which needs `position: relative`). Hidden at 0. Not with children. */
  overlay?: boolean;
  /** The colour of the ring round a pinned badge, or one on a picture: the colour of what is behind it, when that is not the page's. Any CSS colour; it sets `--badge-ring`. */
  ring?: string;
  /** A new count rolls in, digit by digit (RollingNumber), so a change is seen: badge.update({ count }). Off, the number is simply the new one. */
  animate?: boolean;
  /** Something to pin the badge to, such as an Icon: it sits on the top-right corner, hidden while the count is 0. */
  children?: Child;
}


/** A number in a small pill, beside a label or pinned to an icon. Same markup as the React Badge. */
export default function Badge(props: BadgeProps): NurvusElement<HTMLSpanElement, BadgeProps> {
  // What it showed when it was last built: a count it already showed does not come in again, and one that goes back to
  // 0 leaves the way it came (motion.json, badge.out), then is taken out.
  let before = 0;
  // What the number read when it was last built, for animate: the new one rolls from it.
  let read: { count: number; text: string } | null = null;
  return updatable(({ count, max = 99, tone, color, label, more = false, overlay = false, ring, animate = false, children, className, style, ...rest }: BadgeProps) => {
    const pinned = children !== undefined && children !== null && children !== false;
    const leaving = pinned && count <= 0 && before > 0;
    const still = pinned && count > 0 && before > 0;
    const shown = leaving ? before : count;
    before = count;
    // What a screen reader hears in place of the number: the label, or "2 more".
    const said = label || (more ? moreLabel(shown) : '');
    // The number: plain, or with animate the digits that changed roll (RollingNumber's markup), up for a higher count.
    const text = badgeText(shown, max, more);
    const old = read;
    read = { count: shown, text };
    const number = (): Child => (animate ? {
      tag: 'span',
      className: classNames('rolling-number', CONSTANT.CLASS_PREFIX),
      'data-direction': !old || shown >= old.count ? 'up' : 'down',
      style: { '--rolling-number-duration': `${ROLLING_MS}ms` } as Style,
      children: rollingParts(text, old && old.text !== text ? old.text : null),
    } : text);
    const badge = () => spawn<HTMLSpanElement>({
      className: classNames(className, 'badge', CONSTANT.CLASS_PREFIX),
      'data-tone': color ? 'custom' : tone ?? (pinned ? 'danger' : 'neutral'),
      'data-pinned': pinned || undefined,
      'data-overlay': (overlay && !pinned) || undefined,
      'data-still': still || undefined,
      'data-leaving': leaving || undefined,
      'aria-hidden': leaving ? 'true' : undefined,
      style: color || ring ? { ...(typeof style === 'object' ? style as Style : {}), ...(color ? { '--badge-fill': color } : null), ...(ring ? { '--badge-ring': ring } : null) } as Style : style,
      // Not pinned: "+0" and a pill on a picture with nothing to count say nothing. It stays in the page, not drawn, so
      // update() has an element to put the next count in.
      hidden: (!pinned && count <= 0 && (more || overlay)) || undefined,
      ...rest,
      tag: 'span',
      children: said
        ? [{ tag: 'span', 'aria-hidden': 'true', children: number() }, { tag: 'span', className: classNames('badge-label', CONSTANT.CLASS_PREFIX), children: said }]
        : (animate ? number() : badgeText(shown, max)),
    });
    if (!pinned) return badge();
    const pill = count > 0 || leaving ? badge() : null;
    if (pill && leaving) setTimeout(() => pill.remove(), Math.max(motion.badge.out.ms, motion.badge.reducedMotion.outMs));
    return spawn<HTMLSpanElement>({
      tag: 'span',
      className: classNames('badge-anchor', CONSTANT.CLASS_PREFIX),
      children: pill ? [children, pill] : children,
    });
  }, props);
}
