import classNames from 'classnames';
import CONSTANT from '../constants';
import { iconNodes, iconWeight, IconName } from '../icons';
import { ICON_DEFAULT_SIZE } from '../iconSize';
import { spawn, ElementProps } from './spawn';
import { updatable } from './update';
import '../components/Icon/Icon.scss';

const SVG = 'http://www.w3.org/2000/svg';

export interface IconProps extends ElementProps {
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
}

/** The <svg> Icon returns, with update() like every other component. */
export type IconElement = SVGSVGElement & { update(changes: Partial<IconProps>): IconElement };

/**
 * An icon from the NURVUS set, as an <svg> element: the same markup as the
 * React Icon. With no size it fits the words beside it, in the text's color; decorative unless it has a
 * label. icon.update({ name: 'check' }) swaps it for another.
 */
export default function Icon(props: IconProps): IconElement {
  return updatable(({ name, size, label, strokeWidth = iconWeight(name), className, ...rest }: IconProps) => spawn<any>({
    tag: 'svg',
    namespace: SVG,
    className: classNames(className, 'icon', CONSTANT.CLASS_PREFIX),
    'data-icon': name,
    ...(size === undefined ? { 'data-fit': 'cap' } : {}),
    viewBox: '0 0 24 24',
    width: size ?? ICON_DEFAULT_SIZE,
    height: size ?? ICON_DEFAULT_SIZE,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: 'false' }),
    ...rest,
    children: iconNodes(name).map(([tag, attrs]) => spawn({ tag, namespace: SVG, ...attrs })),
  }), props) as unknown as IconElement;
}
