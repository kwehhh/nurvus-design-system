import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './PageHeader.scss';

export type PageHeaderLevel = 1 | 2 | 3;
export type PageHeaderDescriptionSize = 'medium' | 'small';

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The page's name: its one big heading. */
  title: React.ReactNode;
  /** A short line over the title, in small capitals: where the page sits ("Reports", "Settings"). */
  eyebrow?: React.ReactNode;
  /** A line or two under the title: what the page is for, or when it was last updated. */
  description?: React.ReactNode;
  /** The description's size: medium (the body role, 16; the default) or small (the caption role, 14 on 20), for a header over a dense page of small type. */
  descriptionSize?: PageHeaderDescriptionSize;
  /** Buttons at the right of the title (the page's main action); they wrap under it on a phone. */
  actions?: React.ReactNode;
  /** The title's heading level: 1 (the page's h1) if you leave it out; 2 or 3 for a header inside a page. */
  level?: PageHeaderLevel;
  /** Anything under the header's words: a toggle for the period, filters. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * The top of a page: an eyebrow line, the page's title in display type, a line on what it is, buttons at the right and
 * anything under it. One per page, and its
 * title the page's h1. The eyebrow and the description are paragraphs, read in order around the heading.
 */
export default function PageHeader({
  title,
  eyebrow,
  description,
  descriptionSize = 'medium',
  actions,
  level = 1,
  children,
  className,
  ...restProps
}: PageHeaderProps) {
  return (
    <div className={ classNames(className, 'page-header', CONSTANT.CLASS_PREFIX) } { ...restProps }>
      <div className="page-header-top">
        <div className="page-header-text">
          { eyebrow && <p className="page-header-eyebrow">{ eyebrow }</p> }
          { React.createElement(`h${level}`, { className: 'page-header-title' }, title) }
          { description && <p className="page-header-description" data-size={ descriptionSize === 'small' ? 'small' : undefined }>{ description }</p> }
        </div>
        { actions && <div className="page-header-actions">{ actions }</div> }
      </div>
      { children && <div className="page-header-more">{ children }</div> }
    </div>
  );
}
