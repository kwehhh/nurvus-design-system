import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { sortDrop, watchDrop } from '../../drop';
import './DropZone.scss';

export interface DropZoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  /** What a drop does, said on the outline while files are over it: "Drop to add to Front door". */
  label: string;
  /** The files dropped that `accept` takes. */
  onDrop: (files: File[]) => void;
  /** The files dropped that `accept` turns away, to say why (a Callout or a toast). */
  onRefuse?: (files: File[]) => void;
  /** As an `<input type="file">` accept: "image/*,video/*,.heic". Left out, every file. */
  accept?: string;
  /** Takes nothing: a drag passes over it as over the page (a shot that is full). */
  disabled?: boolean;
  /** What files can be dropped on: a row, a card, a list. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * Somewhere on a page that takes files dragged from the computer. It draws
 * nothing of its own until files are over it; then a dashed outline in the
 * accent, over what it wraps, says what a drop does. A drag of text or a link
 * leaves it alone. It is an addition, never the only way: keep a button that
 * opens the file picker beside it. From FieldRun.
 */
export default function DropZone({
  className,
  label,
  onDrop,
  onRefuse,
  accept,
  disabled = false,
  children,
  ...restProps
}: DropZoneProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [over, setOver] = React.useState(false);
  // The latest props, read when the files land, so the listeners are added once.
  const latest = React.useRef({ onDrop, onRefuse, accept, disabled });
  React.useEffect(() => { latest.current = { onDrop, onRefuse, accept, disabled }; });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    return watchDrop(el, {
      over: setOver,
      disabled: () => latest.current.disabled,
      drop: (files) => {
        const { taken, refused } = sortDrop(files, latest.current.accept);
        if (taken.length > 0) latest.current.onDrop(taken);
        if (refused.length > 0) latest.current.onRefuse?.(refused);
      },
    });
  }, []);
  return (
    <div
      ref={ ref }
      className={ classNames(className, 'drop-zone', CONSTANT.CLASS_PREFIX, { 'drop-zone-is-over': over && !disabled }) }
      { ...restProps }
    >
      { children }
      { over && !disabled && <div className="drop-zone-over" aria-hidden="true"><span>{ label }</span></div> }
    </div>
  );
}
