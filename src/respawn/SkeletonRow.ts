import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Style } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/SkeletonRow/SkeletonRow.scss';

export interface SkeletonRowProps extends ElementProps {
  /** How wide: a percent of the space (a number), or any CSS width. */
  width?: number | string;
}

/** Where a line will be while it loads, as plain DOM: the same pulsing hairline as the React SkeletonRow. */
export default function SkeletonRow(props: SkeletonRowProps = {}): NurvusElement<HTMLDivElement, SkeletonRowProps> {
  return updatable(({ width = 100, className, style, ...rest }: SkeletonRowProps) => spawn<HTMLDivElement>({
    ...rest,
    'aria-hidden': 'true',
    className: classNames(className, 'skeleton-row', CONSTANT.CLASS_PREFIX),
    style: { width: typeof width === 'number' ? `${width}%` : width, ...(typeof style === 'object' ? style as Style : {}) },
  }), props);
}
