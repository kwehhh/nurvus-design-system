import classNames from 'classnames';
import CONSTANT from '../constants';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/SummaryRow/SummaryRow.scss';

export interface SummaryRowProps extends ElementProps {
  /** What it is. One line. */
  label: string;
  /** How many or how much. */
  value: Child;
  /** It needs someone to act: the value turns accent and bold. */
  urgent?: boolean;
  /** Where it leads: a link, with a chevron. */
  href?: string;
  /** What it does: a button, with a chevron. */
  onClick?: (event: MouseEvent, el: HTMLElement) => void;
}

/** One line of a dashboard, as plain DOM: the same <a>, <button> or <div> as the React SummaryRow. */
export default function SummaryRow(props: SummaryRowProps): NurvusElement<HTMLElement, SummaryRowProps> {
  return updatable(({ label, value, urgent = false, href, onClick, className, ...rest }: SummaryRowProps) => {
    const action = Boolean(href || onClick);
    return spawn<HTMLElement>({
      ...rest,
      tag: href ? 'a' : onClick ? 'button' : 'div',
      href,
      type: !href && onClick ? 'button' : undefined,
      onClick,
      className: classNames(className, 'summary-row', CONSTANT.CLASS_PREFIX),
      'data-urgent': urgent || undefined,
      'data-action': action || undefined,
      children: [
        { tag: 'span', className: 'summary-row-label', children: label },
        { tag: 'span', className: 'summary-row-value', children: value },
        action ? Icon({ name: 'chevron-right', className: 'summary-row-chevron' }) : null,
      ],
    });
  }, props);
}
