import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './Skeleton.scss';

/** What loads where the block is: a title, a line of body text, a caption, an eyebrow, a medium or a large Button, a field, a Tag, a picture or a face. */
export type SkeletonKind = 'title' | 'body' | 'caption' | 'eyebrow' | 'button' | 'button-large' | 'field' | 'tag' | 'picture' | 'face';
/** How the block moves: a band of light on a slow pulse (both), the band alone, or the pulse alone. */
export type SkeletonLook = 'combined' | 'sheen' | 'pulse';

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** What loads there, so the block is its size: a line of `title` (its 28 line, a block of 20), `body` (24, 16), `caption` (20, 12) or `eyebrow` (16, 8) text, a medium `button` (40, rounded 12) or a large one, `button-large` (48), a large `field` (48, rounded 8, as wide as its row), a `tag` (22, rounded 6), a `picture` (a square, rounded 8) or a `face` (a circle). */
  kind?: SkeletonKind;
  /** How it moves: `combined`, a band of light crossing every 3.2 s on a slow pulse; `sheen`, the band alone; `pulse`, the block breathing to 70% of itself and back every 3 s. Each holds still when the system asks for less motion. */
  look?: SkeletonLook;
  /** How wide a line, a button, a field or a tag is: a percent of the space (a number) or any CSS width. A line and a field fill their row, a button is 6rem, a tag 3rem. Vary it from line to line, so the lines read as text to come. */
  width?: number | string;
  /** A picture's or a face's width and height: pixels (a number) or any CSS length. A picture is 64, a face 40. */
  size?: number | string;
  /** Custom class name. */
  className?: string;
}

const length = (v: number | string | undefined, unit: string) => (typeof v === 'number' ? `${v}${unit}` : v);

/**
 * Where something will be while it loads: a block the size of what comes, a
 * tint of the accent (10%) that moves.
 *
 * Hidden from screen readers: say what is loading once, on the region the
 * blocks fill (aria-busy, and one status), not once per block.
 */
export default function Skeleton({ kind = 'body', look = 'combined', width, size, className, style, ...restProps }: SkeletonProps) {
  const square = kind === 'picture' || kind === 'face';
  const box = square ? { width: length(size, 'px'), height: length(size, 'px') } : { width: length(width, '%') };
  return (
    <span
      aria-hidden="true"
      className={ classNames(className, 'skeleton', CONSTANT.CLASS_PREFIX) }
      data-kind={ kind }
      data-look={ look }
      style={ { ...box, ...style } }
      { ...restProps }
    />
  );
}
