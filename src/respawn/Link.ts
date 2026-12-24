import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import Icon from './Icon';
import { spawn, Child, ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Link/Link.scss';

export interface LinkProps extends ElementProps {
  /** Where it goes. */
  href?: string;
  /** accent (as given): the theme's link color. danger: its red, for a link to something destructive or one inside an error. */
  tone?: 'accent' | 'danger';
  /** Not available now: grey, with no address, no focus and no click; screen readers hear a link that is unavailable. */
  disabled?: boolean;
  /** An icon before the words, from the NURVUS set, at the words' own size. */
  icon?: IconName;
  /** Opens in a new tab: sets `target` and `rel` and ends the words with the external mark. */
  external?: boolean;
  /** Called on a click with the event and the link. */
  onClick?: Listener<MouseEvent>;
  /** Content to render. */
  children?: Child;
}

/** A link in the theme's accent color, or its danger; disabled, with an icon, or opening a new tab. Any other prop (href, target…) goes on the `<a>`. */
export default function Link(props: LinkProps = {}): NurvusElement<HTMLAnchorElement, LinkProps> {
  return updatable(({ children, className, tone = 'accent', disabled = false, icon, external = false, href, onClick, ...rest }: LinkProps) => spawn<HTMLAnchorElement>({
    className: classNames(className, 'link', CONSTANT.CLASS_PREFIX),
    'data-tone': tone === 'danger' ? 'danger' : undefined,
    'data-icon': icon || external ? 'true' : undefined,
    ...rest,
    ...(disabled
      ? { role: 'link', 'aria-disabled': true, onClick: (event: MouseEvent) => event.preventDefault() }
      : { href, onClick, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null) }),
    tag: 'a',
    children: [
      icon ? Icon({ name: icon, size: '1em', className: 'link-icon' }) : null,
      children,
      external ? Icon({ name: 'external-link', size: '1em', className: 'link-icon' }) : null,
    ],
  }), props);
}
