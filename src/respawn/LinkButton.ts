import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps, Listener } from './spawn';
import { updatable, NurvusElement } from './update';
import Icon from './Icon';
import type { IconName } from '../icons';
import metrics from '../components/Button/metrics.json';
import '../components/LinkButton/LinkButton.scss';

export interface LinkButtonProps extends ElementProps {
  /** Called on a click with the event and the button. */
  onClick?: Listener<MouseEvent>;
  /** An icon before the words, from the NURVUS set (`add` for an action that adds). As the React LinkButton. */
  icon?: IconName;
  /** The HTML type attribute: `button` inside a form for one that must not send it. */
  htmlType?: 'button' | 'submit' | 'reset';
  /** Working: the words step aside for a ring on the edge it is anchored to, clicks are ignored; aria-busy. As the React LinkButton. */
  loading?: boolean;
  /** The words. */
  children?: Child;
}

// Small's icon (metrics.json, the one copy), as the React LinkButton.
const ICON = `${metrics.sizes.small.icon / 16}rem`;

/** An action that looks like a link: accent words, no box. A `<button>`; any other prop goes on it. Same markup as the React LinkButton. */
export default function LinkButton(props: LinkButtonProps = {}): NurvusElement<HTMLButtonElement, LinkButtonProps> {
  return updatable(({ className, children, icon, htmlType, loading = false, ...rest }: LinkButtonProps) => {
    const busyRing = loading ? { tag: 'span', className: 'link-button-busy', 'aria-hidden': 'true', style: { width: ICON, height: ICON } } : null;
    const iconEl = icon ? Icon({ name: icon, size: ICON, strokeWidth: metrics.sizes.small.iconStroke }) : null;
    // The words in their own span, as the React LinkButton: working sets them aside and leaves them to be read.
    const label = { tag: 'span', className: 'link-button-label', children };
    return spawn<HTMLButtonElement>({
      className: classNames(className, 'link-button', CONSTANT.CLASS_PREFIX),
      type: htmlType,
      ...rest,
      ...(loading ? { 'data-loading': 'true', 'aria-busy': true, 'aria-disabled': true, onClick: (event: MouseEvent) => event.preventDefault() } : null),
      tag: 'button',
      children: [iconEl, label, busyRing],
    });
  }, props);
}
