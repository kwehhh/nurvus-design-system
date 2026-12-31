import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import type { IconName } from '../../icons';
import './EmptyState.scss';

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** An icon above the title, in a soft circle: what would be here (folder, search, chats). An icon's name, or your own element (an app's mark), set 24 tall with its width its own. */
  icon?: IconName | React.ReactElement;
  /** What is (not) here, as a fact: "No runs yet." "No runs match." */
  title: string;
  /** Why, or what to do: one or two sentences. */
  children?: React.ReactNode;
  /** The way out: usually one Button ("Create Run", "Clear the Filters"). */
  action?: React.ReactNode;
  /** The title's heading level, so it fits the page's outline. */
  level?: 2 | 3 | 4;
  /** Custom class name. */
  className?: string;
}

/**
 * What a list, a table or a search shows when there is nothing in it: what
 * is missing, why, and the one thing to do about it. Spaced by relationship:
 * the icon 16 above the title, the words 8 under it, the action 16 under
 * those, all inside a 32 frame.
 */
export default function EmptyState({ icon, title, children, action, level = 3, className, ...restProps }: EmptyStateProps) {
  const Heading = `h${level}` as 'h2' | 'h3' | 'h4';
  return (
    <div className={ classNames(className, 'empty-state', CONSTANT.CLASS_PREFIX) } { ...restProps }>
      { icon ? <span className="empty-state-icon" data-own={ typeof icon === 'string' ? undefined : '' } aria-hidden={ typeof icon === 'string' ? undefined : true }>{ typeof icon === 'string' ? <Icon name={ icon } size="1.5rem" /> : icon }</span> : null }
      <Heading className="empty-state-title">{ title }</Heading>
      { children ? <div className="empty-state-body">{ children }</div> : null }
      { action ? <div className="empty-state-action">{ action }</div> : null }
    </div>
  );
}
