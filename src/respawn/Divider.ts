import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Divider/Divider.scss';

export interface DividerProps extends ElementProps {
  /** Room above and below the rule: 32 between sections, 16 between groups inside one. */
  spacing?: 16 | 32;
  /** Words at the rule's start, the rule running on after them ("Thursday, December 4"); the separator's name. */
  label?: string;
  /** Where the label sits: at the start, or centred with the rule on both sides ("or"). */
  labelAlign?: 'start' | 'center';
}

/** A rule between sections, as plain DOM: the same markup as the React Divider (<hr>, or a named separator). */
export default function Divider(props: DividerProps = {}): NurvusElement<HTMLElement, DividerProps> {
  return updatable(({ spacing = 32, label, labelAlign = 'start', className, ...rest }: DividerProps) => {
    const cls = classNames(className, 'divider', CONSTANT.CLASS_PREFIX);
    if (label) {
      return spawn<HTMLElement>({
        className: cls,
        'data-spacing': spacing,
        'data-label': labelAlign === 'center' ? 'center' : '',
        role: 'separator',
        'aria-label': label,
        ...rest,
        tag: 'div',
        children: { tag: 'span', className: 'divider-label', 'aria-hidden': 'true', children: label },
      });
    }
    return spawn<HTMLElement>({
      ...rest,
      tag: 'hr',
      className: cls,
      'data-spacing': spacing,
    });
  }, props);
}
