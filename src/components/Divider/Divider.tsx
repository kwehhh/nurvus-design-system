import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './Divider.scss';

export type DividerSpacing = 16 | 32;

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  /** Room above and below the rule: 32 between sections (Spacing: "sections"), 16 between groups inside one. */
  spacing?: DividerSpacing;
  /** Custom class name. */
  className?: string;
}

/**
 * A rule between two things that are not the same kind of thing: sections
 * whose only other separator is space, where space has not been enough. Not
 * between the rows of a list: a rule under every row turns a list into a
 * table. A real <hr>, so screen readers say "separator".
 */
export default function Divider({ spacing = 32, className, ...restProps }: DividerProps) {
  return <hr className={ classNames(className, 'divider', CONSTANT.CLASS_PREFIX) } data-spacing={ spacing } { ...restProps } />;
}
