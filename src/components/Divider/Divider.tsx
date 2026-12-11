import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './Divider.scss';

export type DividerSpacing = 16 | 32;

export interface DividerProps extends React.HTMLAttributes<HTMLElement> {
  /** Room above and below the rule: 32 between sections (Spacing: "sections"), 16 between groups inside one. */
  spacing?: DividerSpacing;
  /**
   * Words at the rule's start, the rule running on after them: where a stream of things changes day, or group
   * ("Thursday, December 4"). Screen readers hear them as the separator's name.
   */
  label?: string;
  /** Where the label sits: at the start (a group's name), or centred with the rule on both sides (a choice: "or"). */
  labelAlign?: 'start' | 'center';
  /** Custom class name. */
  className?: string;
}

/**
 * A rule between two things that are not the same kind of thing: sections
 * whose only other separator is space, where space has not been enough. Not
 * between the rows of a list: a rule under every row turns a list into a
 * table. A real <hr>, so screen readers say "separator"; with a label, a
 * separator named by it (an <hr> can hold no words).
 */
export default function Divider({ spacing = 32, label, labelAlign = 'start', className, ...restProps }: DividerProps) {
  const cls = classNames(className, 'divider', CONSTANT.CLASS_PREFIX);
  if (label) {
    return (
      <div className={ cls } data-spacing={ spacing } data-label={ labelAlign === 'center' ? 'center' : '' } role="separator" aria-label={ label } { ...restProps }>
        <span className="divider-label" aria-hidden="true">{ label }</span>
      </div>
    );
  }
  return <hr className={ cls } data-spacing={ spacing } { ...restProps } />;
}
