import classNames from 'classnames';
import CONSTANT from '../constants';
import { CALLOUT_ICON } from '../components/Callout/tones';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Callout/Callout.scss';

/** info, success, warning or danger (the same four as the React Callout's CalloutTone). */
export type CalloutTone = 'info' | 'success' | 'warning' | 'danger';

export interface CalloutProps extends ElementProps {
  /** info, success, warning or danger: the color, the icon and how it is announced. */
  tone?: CalloutTone;
  /** A short first line in bold. */
  title?: Child;
  /** What happened, and what to do about it. */
  children?: Child;
  /** The way forward, under the words: usually one Button. */
  action?: Child;
  /** Shows a close button that calls this. */
  onDismiss?: () => void;
  /** The close button's name for screen readers. */
  dismissLabel?: string;
}

/** A message in the flow of the page. Same markup as the React Callout. */
export default function Callout(props: CalloutProps = {}): NurvusElement<HTMLDivElement, CalloutProps> {
  return updatable(({ tone = 'info', title, children, action, onDismiss, dismissLabel = 'Dismiss', className, ...rest }: CalloutProps) => spawn<HTMLDivElement>({
    className: classNames(className, 'callout', CONSTANT.CLASS_PREFIX),
    'data-tone': tone,
    role: tone === 'danger' ? 'alert' : 'status',
    ...rest,
    children: [
      Icon({ name: CALLOUT_ICON[tone], className: 'callout-icon' }),
      {
        className: 'callout-body',
        children: [
          title !== undefined && title !== null ? { tag: 'p', className: 'callout-title', children: title } : null,
          children !== undefined && children !== null ? { className: 'callout-text', children } : null,
          action ? { className: 'callout-action', children: action } : null,
        ],
      },
      onDismiss ? {
        tag: 'button',
        type: 'button',
        className: 'callout-dismiss',
        'aria-label': dismissLabel,
        onClick: () => onDismiss(),
        children: Icon({ name: 'close', size: '1em' }),
      } : null,
    ],
  }), props);
}
