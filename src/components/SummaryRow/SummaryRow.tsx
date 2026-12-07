import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import './SummaryRow.scss';

export interface SummaryRowProps extends React.HTMLAttributes<HTMLElement> {
  /** What it is: "Waiting on you". One line; a long one ends in "…". */
  label: string;
  /** How many or how much: a count, an amount, a status. Figures line up (tabular). A long one wraps; the label keeps its words. */
  value: React.ReactNode;
  /** It needs someone to act: the value turns accent and bold. Only then, or it means nothing. */
  urgent?: boolean;
  /** Where the row leads: it becomes a link, with a chevron. */
  href?: string;
  /** What the row does: it becomes a button, with a chevron. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Custom class name. */
  className?: string;
}

/**
 * One line of a dashboard: what it is, how many or how much, and a way in.
 * With href it is a link and with onClick a button, so a screen reader says
 * the label and the value as its name ("Waiting on you 3, link"); without
 * either it is a plain row. Rows in a stack get a hairline between them.
 */
export default function SummaryRow({ label, value, urgent = false, href, onClick, className, ...restProps }: SummaryRowProps) {
  const action = Boolean(href || onClick);
  const props = {
    className: classNames(className, 'summary-row', CONSTANT.CLASS_PREFIX),
    'data-urgent': urgent || undefined,
    'data-action': action || undefined,
    onClick,
    ...restProps,
  };
  const body = (
    <>
      <span className="summary-row-label">{ label }</span>
      <span className="summary-row-value">{ value }</span>
      { action ? <Icon name="chevron-right" className="summary-row-chevron" /> : null }
    </>
  );
  if (href) return <a href={ href } { ...props }>{ body }</a>;
  if (onClick) return <button type="button" { ...props }>{ body }</button>;
  return <div { ...props }>{ body }</div>;
}
