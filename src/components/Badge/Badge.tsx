import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { badgeText, moreLabel } from './badgeText';
import RollingNumber from '../RollingNumber/RollingNumber';
import motion from '../../styles/motion.json';
import './Badge.scss';

export type BadgeTone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning' | 'info';

export interface BadgeProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number to show. */
  count: number;
  /** Above this the badge reads "99+" (or whatever max is), so it never grows past three characters. */
  max?: number;
  /** neutral: a quiet count after a label ("In progress 4"). accent, danger, success, warning or info: a filled count that asks to be seen (waiting, unread, done, held up). When it is pinned to something and you give no tone, it is danger; pinned and neutral, it is filled in the muted text colour. */
  tone?: BadgeTone;
  /** A fill of your own, any CSS colour, in place of a tone's. Its number is drawn in white, in every theme (a fixed fill needs a fixed colour on it, where a tone's changes with the theme), so choose a fill that reads 4.5:1 against white. */
  color?: string;
  /** What the number means, for screen readers ("3 unread messages"), when nothing beside it says so. Read instead of the bare number. */
  label?: string;
  /** The count is how many more there are than are shown (3 of 5 pictures: 2 more). It reads "+2", is said as "2 more" unless you give a `label`, and is hidden at 0. */
  more?: boolean;
  /** For sitting on a picture or any busy surface: the pill is filled in the text colour with the page's colour on it, a little larger (24 tall), ringed so it reads on any picture, and placed 8 in from the bottom-right corner of the box that holds it (which needs `position: relative`). Hidden at 0. Give a tone to change its fill. Not with children. */
  overlay?: boolean;
  /** The colour of the ring round a pinned badge, or one on a picture: the colour of what is behind it, when that is not the page's (a Panel, a tinted bar, a side menu). Any CSS colour; it sets `--badge-ring`. Without it the ring is the page's colour. */
  ring?: string;
  /** A new count rolls in, digit by digit (RollingNumber: a higher one from the top, a lower one from below, in 0.3s), so a change is seen. Off, the number is simply the new one. With less motion asked for it is simply the new one either way. */
  animate?: boolean;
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
 * as its fill), so it stays a pill on the accent. With `more` it counts what
 * is not shown ("+2"), and with `overlay` it sits on a picture's corner.
 */
export default function Badge({
  count,
  max = 99,
  tone,
  color,
  label,
  more = false,
  overlay = false,
  ring,
  animate = false,
  children,
  className,
  style,
  ...restProps
}: BadgeProps) {
  const pinned = children !== undefined && children !== null;
  const showing = count > 0;
  // A pinned badge leaves the way it came (motion.json, badge.out): once its count is back to 0 it stays, with the
  // number it had, for as long as its way out takes, then goes. Up as soon as there is a count again.
  const [present, setPresent] = React.useState(showing);
  if (showing && !present) setPresent(true);
  const had = React.useRef(count);
  if (showing) had.current = count;
  React.useEffect(() => {
    if (showing || !present) return undefined;
    const timer = setTimeout(() => setPresent(false), Math.max(motion.badge.out.ms, motion.badge.reducedMotion.outMs));
    return () => clearTimeout(timer);
  }, [showing, present]);
  if (pinned && !present) return <>{ children }</>;
  // Not pinned: "+0" and a pill on a picture with nothing to count say nothing, so neither is drawn.
  if (!pinned && !showing && (more || overlay)) return null;
  const leaving = pinned && !showing;
  const shown = leaving ? had.current : count;
  // What a screen reader hears in place of the number: the label, or "2 more".
  const said = label || (more ? moreLabel(shown) : '');
  // The number: plain, or with animate a RollingNumber writing it the same way ("+2", "99+").
  const number = animate ? <RollingNumber value={ shown } format={ (value) => badgeText(value, max, more) } /> : badgeText(shown, max, more);

  const badge = (
    <span
      className={ classNames(className, 'badge', CONSTANT.CLASS_PREFIX) }
      data-tone={ color ? 'custom' : tone ?? (pinned ? 'danger' : 'neutral') }
      data-pinned={ pinned || undefined }
      data-overlay={ (overlay && !pinned) || undefined }
      data-leaving={ leaving || undefined }
      aria-hidden={ leaving || undefined }
      style={ color || ring ? { ...style, ...(color ? { ['--badge-fill' as string]: color } : null), ...(ring ? { ['--badge-ring' as string]: ring } : null) } : style }
      { ...restProps }
    >
      { said ? (
        <>
          <span aria-hidden="true">{ number }</span>
          <span className={ classNames('badge-label', CONSTANT.CLASS_PREFIX) }>{ said }</span>
        </>
      ) : number }
    </span>
  );

  return pinned ? (
    <span className={ classNames('badge-anchor', CONSTANT.CLASS_PREFIX) }>
      { children }
      { badge }
    </span>
  ) : badge;
}
