import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import './Link.scss';

/** accent: a link. danger: one that leads to something destructive or names what went wrong. */
export type LinkTone = 'accent' | 'danger';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** accent (as given): the theme's link color. danger: its red, for a link to something destructive (Delete Account) or one inside an error. */
  tone?: LinkTone;
  /** Not available now. It keeps its place and its words, grey; it has no address, takes no focus and does nothing when pressed, and screen readers hear it as a link that is unavailable. */
  disabled?: boolean;
  /** An icon before the words, from the NURVUS set, at the words' own size. */
  icon?: IconName;
  /** Opens in a new tab: sets `target` and `rel` and ends the words with the external mark. Say so in the words too ("opens in a new tab"). */
  external?: boolean;
  /** Content to render. */
  children?: React.ReactNode;
  /** Where it goes: a page, another site, `mailto:` or `tel:`. */
  href?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A link in the theme's accent color, at the size of the words around it. `tone="danger"` draws it in the theme's
 * red; `disabled` greys it and takes its address away; `icon` leads it and `external` ends it with a mark and opens a
 * new tab. Any other prop (href, target…) goes on the `<a>`.
 */
export default function Link({ children, className, tone = 'accent', disabled = false, icon, external = false, href, onClick, ...restProps }: LinkProps) {
  const marked = icon || external;
  const off = disabled
    ? { role: 'link', 'aria-disabled': true, onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault() }
    : { href, onClick, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null) };
  return (
    <a
      className={ classNames(className, 'link', CONSTANT.CLASS_PREFIX) }
      data-tone={ tone === 'danger' ? 'danger' : undefined }
      data-icon={ marked ? 'true' : undefined }
      { ...restProps }
      { ...off }
    >
      { icon ? <Icon name={ icon } size="1em" className="link-icon" /> : null }
      { children }
      { external ? <Icon name="external-link" size="1em" className="link-icon" /> : null }
    </a>
  );
}
