import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Divider/Divider.scss';

export interface DividerProps extends ElementProps {
  /** Room above and below the rule: 32 between sections, 16 between groups inside one. */
  spacing?: 16 | 32;
}

/** A rule between sections, as plain DOM: the same <hr> as the React Divider. */
export default function Divider(props: DividerProps = {}): NurvusElement<HTMLHRElement, DividerProps> {
  return updatable(({ spacing = 32, className, ...rest }: DividerProps) => spawn<HTMLHRElement>({
    ...rest,
    tag: 'hr',
    className: classNames(className, 'divider', CONSTANT.CLASS_PREFIX),
    'data-spacing': spacing,
  }), props);
}
