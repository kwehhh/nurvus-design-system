import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { CALLOUT_ICON } from './tones';
import type { CalloutTone } from './tones';
import './Callout.scss';

export { CALLOUT_ICON };
export type { CalloutTone };

export interface CalloutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What kind of news: info (a hint, a notice), success (it worked), warning (it may not work) or danger (it failed). Sets the color, the icon and how it is announced. */
  tone?: CalloutTone;
  /** A short first line in bold: "Payment failed". Leave it out when one sentence says it all. */
  title?: React.ReactNode;
  /** What happened, and what to do about it: one or two sentences. May hold a Link. */
  children?: React.ReactNode;
  /** The way forward, under the words: usually one Button ("Try Again", "Update Card"). */
  action?: React.ReactNode;
  /** Shows a close button that calls this. Hide the callout in it. */
  onDismiss?: () => void;
  /** The close button's name for screen readers. */
  dismissLabel?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A message in the flow of the page, about the page: a failure to fix, a
 * warning, a result, a hint. The tone's color tints its box and draws its edge
 * and icon (each fill is worked out from the theme's own tone, so it reads as
 * that tone); the words stay the theme's text color. Checked in every
 * theme when the themes are built: the words 4.5:1 on each wash, the icon 3:1
 * on it, the edge 3:1 on the page and on a card.
 * Danger is announced at once (role="alert"); the other tones politely
 * (role="status"). For news that comes and goes on its own, use a toast.
 */
export default function Callout({
  tone = 'info',
  title,
  children,
  action,
  onDismiss,
  dismissLabel = 'Dismiss',
  className,
  ...restProps
}: CalloutProps) {
  return (
    <div
      className={ classNames(className, 'callout', CONSTANT.CLASS_PREFIX) }
      data-tone={ tone }
      role={ tone === 'danger' ? 'alert' : 'status' }
      { ...restProps }
    >
      <Icon name={ CALLOUT_ICON[tone] } className="callout-icon" />
      <div className="callout-body">
        { title ? <p className="callout-title">{ title }</p> : null }
        { children ? <div className="callout-text">{ children }</div> : null }
        { action ? <div className="callout-action">{ action }</div> : null }
      </div>
      { onDismiss ? (
        <button type="button" className="callout-dismiss" aria-label={ dismissLabel } onClick={ onDismiss }>
          <Icon name="close" size="1em" />
        </button>
      ) : null }
    </div>
  );
}
