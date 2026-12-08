import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import { BUTTON_ICON_SIZE, BUTTON_ICON_STROKE } from '../Button/Button';
import './LinkButton.scss';

export interface LinkButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** An icon before the words, from the NURVUS set, as on a Button: `add` for an action that adds (+ New Template). */
  icon?: IconName;
  /** The HTML type attribute: `button` inside a form for one that must not send it. Left out, a button in a form submits it. */
  htmlType?: 'button' | 'submit' | 'reset';
  /**
   * Working: for an action that waits (Use My Location while it finds the address). Its words step aside for a ring in
   * their color, so the ring stands on the edge the LinkButton is anchored to (at a label's end: the field's right
   * edge); clicks are ignored, and screen readers still hear its words and that it is busy.
   */
  loading?: boolean;
  /** The words. A LinkButton always has words: an icon alone is a ghost Button. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * An action that looks like a link: the theme's accent words and no box, in any state. Underlined under the pointer and
 * pressed, darker toward the text as it is; a 2px accent ring on keyboard focus. A `<button>`, so it does something on
 * this page; to go to another page, use Link. Any other prop (onClick, disabled, aria-*) goes on the `<button>`.
 */
const LinkButton = React.forwardRef<HTMLButtonElement, LinkButtonProps>(function LinkButton({
  className,
  children,
  icon,
  htmlType,
  loading = false,
  ...restProps
}, ref) {
  // Its words are a Button's small ones, so its icon is too: 16, drawn 2px.
  const busyProps = loading
    ? {
      'data-loading': 'true',
      'aria-busy': true,
      'aria-disabled': true,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault(),
    }
    : { onClick: restProps.onClick };
  return (
    <button
      className={ classNames(className, 'link-button', CONSTANT.CLASS_PREFIX) }
      type={ htmlType }
      ref={ ref }
      { ...restProps }
      { ...busyProps }
    >
      { icon ? <Icon name={ icon } size={ BUTTON_ICON_SIZE.small } strokeWidth={ BUTTON_ICON_STROKE.small } /> : null }
      { /* Its own span, so working can set the words aside and still leave them to be read. */ }
      <span className="link-button-label">{ children }</span>
      { loading ? <span className="link-button-busy" aria-hidden="true" style={ { width: BUTTON_ICON_SIZE.small, height: BUTTON_ICON_SIZE.small } } /> : null }
    </button>
  );
});

export default LinkButton;
