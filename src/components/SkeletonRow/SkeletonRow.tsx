import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './SkeletonRow.scss';

export interface SkeletonRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How wide: a percent of the space (a number), or any CSS width. Vary it from row to row, so the lines read as text to come. */
  width?: number | string;
  /** Custom class name. */
  className?: string;
}

/**
 * Where a line of content will be, while it loads: a 1px accent line that
 * slowly pulses. Never a flat, still grey bar: a block of grey reads as
 * content that failed, and it is the heaviest thing on a page that has nothing
 * on it yet. For a page or a card whose shape you know, use Skeleton: blocks
 * the size of what comes, a translucent accent tint, moving.
 * Hidden from screen readers; say "Loading" once on the region it fills
 * (aria-busy, and a status), not once per line.
 */
export default function SkeletonRow({ width = 100, className, style, ...restProps }: SkeletonRowProps) {
  return (
    <div
      aria-hidden="true"
      className={ classNames(className, 'skeleton-row', CONSTANT.CLASS_PREFIX) }
      style={ { width: typeof width === 'number' ? `${width}%` : width, ...style } }
      { ...restProps }
    />
  );
}
