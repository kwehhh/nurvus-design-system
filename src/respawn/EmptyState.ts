import classNames from 'classnames';
import CONSTANT from '../constants';
import type { IconName } from '../icons';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/EmptyState/EmptyState.scss';

export interface EmptyStateProps extends ElementProps {
  /** An icon above the title, in a soft circle: an icon's name, or your own element, set 24 tall with its width its own. */
  icon?: IconName | Node;
  /** What is (not) here, as a fact. */
  title: string;
  /** Why, or what to do. */
  children?: Child;
  /** The way out: usually one Button. */
  action?: Child;
  /** The title's heading level. */
  level?: 2 | 3 | 4;
}

/** What an empty list, table or search shows. Same markup as the React EmptyState. */
export default function EmptyState(props: EmptyStateProps): NurvusElement<HTMLDivElement, EmptyStateProps> {
  return updatable(({ icon, title, children, action, level = 3, className, ...rest }: EmptyStateProps) => spawn<HTMLDivElement>({
    className: classNames(className, 'empty-state', CONSTANT.CLASS_PREFIX),
    ...rest,
    children: [
      icon ? { tag: 'span', className: 'empty-state-icon', 'data-own': typeof icon === 'string' ? undefined : '', 'aria-hidden': typeof icon === 'string' ? undefined : 'true', children: typeof icon === 'string' ? Icon({ name: icon, size: '1.5rem' }) : icon } : null,
      { tag: `h${level}`, className: 'empty-state-title', children: title },
      children !== undefined && children !== null ? { className: 'empty-state-body', children } : null,
      action ? { className: 'empty-state-action', children: action } : null,
    ],
  }), props);
}
