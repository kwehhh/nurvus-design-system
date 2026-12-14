import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './Island.scss';

export interface IslandProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** What a screen reader calls it: "Your decision". It is a region, so it is one jump away. */
  label: string;
  /** The page's main action first, then what is waiting ("Waiting on Chris to approve"), at the start. */
  children: React.ReactNode;
  /** What sits at the right end, apart from the main action: "Request Changes". On a narrow page it wraps under. */
  end?: React.ReactNode;
  /** It floats over the foot of what scrolls (sticky, 16 up), the page passing under it. false: it stays in its place. */
  floating?: boolean;
  /** Custom class name. */
  className?: string;
}

/**
 * The page's decision, floating over the foot of the page: the main action
 * and who it is waiting on at the start, a second action at the right end.
 * The page scrolls on under it, showing round its edges, and its last
 * section ends above it. One per page. A region named by label, so a screen
 * reader can jump to it.
 */
export default function Island({ label, children, end, floating = true, className, ...restProps }: IslandProps) {
  return (
    <section
      className={ classNames(className, 'island', CONSTANT.CLASS_PREFIX) }
      aria-label={ label }
      data-floating={ floating || undefined }
      { ...restProps }
    >
      <div className="island-start">{ children }</div>
      { end ? <div className="island-end">{ end }</div> : null }
    </section>
  );
}
