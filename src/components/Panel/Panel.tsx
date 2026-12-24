import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './Panel.scss';

export type PanelPadding = 'none' | 'small' | 'medium';
export type PanelTitleLevel = 2 | 3 | 4 | 5 | 6;
export type PanelVariant = 'default' | 'outline';

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Heading at the top of the panel. */
  title?: React.ReactNode;
  /** A line under the title, in muted caption type: what the panel shows, or its period ("Last 30 days"). */
  subtitle?: React.ReactNode;
  /** Controls at the right of the title (a toggle, a link, a small button); they wrap under it when there's no room. */
  actions?: React.ReactNode;
  /** The title's heading level, so the page's headings go in order (an h2 page section, an h4 inside one): 3 if you leave it out. */
  titleLevel?: PanelTitleLevel;
  /** Footer line under a hairline, in caption type. */
  caption?: React.ReactNode;
  /** Inner spacing: none (e.g. a full-bleed image), small (12px) or medium (16px). */
  padding?: PanelPadding;
  /** Fill: default (the theme's surface: grey on a white page in a light theme) or outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`, as Button's outline), for panels on a tinted page or panels that hold grey parts, so nothing sits grey on grey. A bevelled theme keeps its window face. */
  variant?: PanelVariant;
  /** The panel's content. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * A card: the theme's surface (or white, with variant="outline"), a hairline
 * border and 12px corners, with an optional title and a caption footer. Use it to group related content. A
 * subtitle under the title and actions beside it
 * make a header row; titleLevel sets its heading.
 */
export default function Panel({
  title,
  subtitle,
  actions,
  titleLevel = 3,
  caption,
  padding = 'medium',
  variant = 'default',
  children,
  className,
  ...restProps
}: PanelProps) {
  return (
    <section
      className={ classNames(className, 'panel', CONSTANT.CLASS_PREFIX) }
      data-padding={ padding }
      data-variant={ variant }
      { ...restProps }
    >
      { (title || subtitle || actions || children) && (
        <div className="panel-body">
          { subtitle || actions ? (
            <div className="panel-header">
              { title || subtitle ? (
                <div className="panel-heading">
                  { title && React.createElement(`h${titleLevel}`, { className: 'panel-title' }, title) }
                  { subtitle && <p className="panel-subtitle">{ subtitle }</p> }
                </div>
              ) : null }
              { actions && <div className="panel-actions">{ actions }</div> }
            </div>
          ) : title && React.createElement(`h${titleLevel}`, { className: 'panel-title' }, title) }
          { children }
        </div>
      ) }
      { caption && <div className="panel-caption">{ caption }</div> }
    </section>
  );
}
