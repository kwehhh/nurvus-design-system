import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { iconNodes, iconWeight, IconName } from '../../icons';
import { ICON_DEFAULT_SIZE } from '../../iconSize';
import './Icon.scss';

export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'name'> {
  /** Which icon (Foundations > Icons lists them all). */
  name: IconName;
  /**
   * Width and height. A number is pixels. Left out, the icon fits the words it sits beside: drawn as tall as a
   * capital letter, standing on the baseline (a 0.873em box). `1em` is a box as tall as the text size.
   */
  size?: number | string;
  /** Says what the icon means, for an icon that stands alone (screen readers read it). Leave it out when text beside it already says it. */
  label?: string;
  /** Line thickness in grid units (the grid is 24). Defaults to the icon's own: 2, or 1.5 for the tab set. */
  strokeWidth?: number;
  /** Custom class name. */
  className?: string;
}

/**
 * An icon from the NURVUS set: drawn on a 24-unit grid with round 2-unit
 * lines, in the text's color (currentColor). With no size it fits the words
 * beside it: as tall as a capital letter. Decorative unless you give it a label.
 */
export default function Icon({ name, size, label, strokeWidth = iconWeight(name), className, ...restProps }: IconProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: 'false' as const };
  return (
    <svg
      className={ classNames(className, 'icon', CONSTANT.CLASS_PREFIX) }
      data-icon={ name }
      data-fit={ size === undefined ? 'cap' : undefined }
      viewBox="0 0 24 24"
      width={ size ?? ICON_DEFAULT_SIZE }
      height={ size ?? ICON_DEFAULT_SIZE }
      fill="none"
      stroke="currentColor"
      strokeWidth={ strokeWidth }
      strokeLinecap="round"
      strokeLinejoin="round"
      { ...a11y }
      { ...restProps }
    >
      { iconNodes(name).map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs })) }
    </svg>
  );
}
