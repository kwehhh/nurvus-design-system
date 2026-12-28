import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps, Style } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Skeleton/Skeleton.scss';

export type SkeletonKind = 'title' | 'body' | 'caption' | 'eyebrow' | 'button' | 'button-large' | 'field' | 'tag' | 'picture' | 'face';
export type SkeletonLook = 'combined' | 'sheen' | 'pulse';

export interface SkeletonProps extends ElementProps {
  /** What loads there: title, body, caption or eyebrow text, a medium or a large button, a field, a tag, a picture or a face. */
  kind?: SkeletonKind;
  /** How it moves: combined (the default), sheen or pulse. Each holds still with reduced motion. */
  look?: SkeletonLook;
  /** How wide a line, a button, a field or a tag is: a percent of the space (a number) or any CSS width. */
  width?: number | string;
  /** A picture's or a face's width and height: pixels (a number) or any CSS length. */
  size?: number | string;
}

const length = (v: number | string | undefined, unit: string) => (typeof v === 'number' ? `${v}${unit}` : v);

/** Where something will be while it loads, as plain DOM: the same moving block as the React Skeleton, hidden from screen readers. */
export default function Skeleton(props: SkeletonProps = {}): NurvusElement<HTMLSpanElement, SkeletonProps> {
  return updatable(({ kind = 'body', look = 'combined', width, size, className, style, ...rest }: SkeletonProps) => {
    const square = kind === 'picture' || kind === 'face';
    const box = square ? { width: length(size, 'px'), height: length(size, 'px') } : { width: length(width, '%') };
    return spawn<HTMLSpanElement>({
      ...rest,
      tag: 'span',
      'aria-hidden': 'true',
      className: classNames(className, 'skeleton', CONSTANT.CLASS_PREFIX),
      'data-kind': kind,
      'data-look': look,
      style: { ...box, ...(typeof style === 'object' ? style as Style : {}) } as Style,
    });
  }, props);
}
