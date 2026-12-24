import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Style } from './spawn';
import { updatable, NurvusElement } from './update';
import { badgeText, moreLabel } from '../components/Badge/badgeText';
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
  /** Something to pin the badge to, such as an Icon: it sits on the top-right corner, hidden while the count is 0. */
  children?: Child;
}


/** A number in a small pill, beside a label or pinned to an icon. Same markup as the React Badge. */
export default function Badge(props: BadgeProps): NurvusElement<HTMLSpanElement, BadgeProps> {
  // What it showed when it was last built: a count it already showed does not come in again, and one that goes back to
  // 0 leaves the way it came (motion.json, badge.out), then is taken out.
  let before = 0;
  return updatable(({ count, max = 99, tone, color, label, more = false, overlay = false, children, className, style, ...rest }: BadgeProps) => {
    const pinned = children !== undefined && children !== null && children !== false;
    const leaving = pinned && count <= 0 && before > 0;
    const still = pinned && count > 0 && before > 0;
    const shown = leaving ? before : count;
    before = count;
    // What a screen reader hears in place of the number: the label, or "2 more".
    const said = label || (more ? moreLabel(shown) : '');
    const badge = () => spawn<HTMLSpanElement>({
      className: classNames(className, 'badge', CONSTANT.CLASS_PREFIX),
      'data-tone': color ? 'custom' : tone ?? (pinned ? 'danger' : 'neutral'),
      'data-pinned': pinned || undefined,
      'data-overlay': (overlay && !pinned) || undefined,
      'data-still': still || undefined,
      'data-leaving': leaving || undefined,
      'aria-hidden': leaving ? 'true' : undefined,
      style: color ? { ...(typeof style === 'object' ? style as Style : {}), '--badge-fill': color } as Style : style,
      // Not pinned: "+0" and a pill on a picture with nothing to count say nothing. It stays in the page, not drawn, so
      // update() has an element to put the next count in.
      hidden: (!pinned && count <= 0 && (more || overlay)) || undefined,
      ...rest,
      tag: 'span',
      children: said
        ? [{ tag: 'span', 'aria-hidden': 'true', children: badgeText(shown, max, more) }, { tag: 'span', className: classNames('badge-label', CONSTANT.CLASS_PREFIX), children: said }]
        : badgeText(shown, max),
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
