import classNames from 'classnames';
import CONSTANT from '../constants';
import { sortDrop, watchDrop } from '../drop';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/DropZone/DropZone.scss';

export interface DropZoneProps extends Omit<ElementProps, 'onDrop'> {
  /** What a drop does, said on the outline while files are over it: "Drop to add to Front door". */
  label: string;
  /** The files dropped that `accept` takes. */
  onDrop: (files: File[]) => void;
  /** The files dropped that `accept` turns away, to say why. */
  onRefuse?: (files: File[]) => void;
  /** As an <input type="file"> accept: "image/*,video/*,.heic". Left out, every file. */
  accept?: string;
  /** Takes nothing: a drag passes over it as over the page. */
  disabled?: boolean;
  /** What files can be dropped on. */
  children?: Child | Child[];
  /** Custom class name. */
  className?: string;
}

/**
 * The drop zone as plain DOM, the same markup as the React one. update({ disabled, label… }) rebuilds
 * it. Keep the element it returns.
 */
export default function DropZone(props: DropZoneProps): NurvusElement<HTMLDivElement, DropZoneProps> {
  const draw = ({ label, onDrop, onRefuse, accept, disabled = false, children, className, ...rest }: DropZoneProps) => {
    const el = spawn<HTMLDivElement>({
      ...rest,
      className: classNames(className, 'drop-zone', CONSTANT.CLASS_PREFIX),
      children,
    });
    let outline: HTMLDivElement | null = null;
    watchDrop(el, {
      disabled: () => disabled,
      over: (on) => {
        el.classList.toggle('drop-zone-is-over', on);
        if (on && !outline) {
          outline = spawn<HTMLDivElement>({ className: 'drop-zone-over', 'aria-hidden': 'true', children: [{ tag: 'span', children: label }] });
          el.append(outline);
        } else if (!on && outline) {
          outline.remove();
          outline = null;
        }
      },
      drop: (files) => {
        const { taken, refused } = sortDrop(files, accept);
        if (taken.length > 0) onDrop(taken);
        if (refused.length > 0) onRefuse?.(refused);
      },
    });
    return el;
  };
  return updatable(draw, props);
}
