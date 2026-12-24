import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Panel/Panel.scss';

export type PanelPadding = 'none' | 'small' | 'medium';
export type PanelTitleLevel = 2 | 3 | 4 | 5 | 6;
export type PanelVariant = 'default' | 'outline';

export interface PanelProps extends ElementProps {
  /** Heading at the top of the panel. */
  title?: Child;
  /** A line under the title, in muted caption type: what the panel shows, or its period ("Last 30 days"). */
  subtitle?: Child;
  /** Controls at the right of the title (a toggle, a link, a small button); they wrap under it when there's no room. */
  actions?: Child;
  /** The title's heading level, so the page's headings go in order (an h2 page section, an h4 inside one): 3 if you leave it out. */
  titleLevel?: PanelTitleLevel;
  /** Footer line under a hairline, in caption type. */
  caption?: Child;
  /** Inner spacing: none (e.g. a full-bleed image), small (12px) or medium (16px). */
  padding?: PanelPadding;
  /** Fill: default (the theme's surface: grey on a white page in a light theme) or outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`, as Button's outline), for panels on a tinted page or panels that hold grey parts, so nothing sits grey on grey. A bevelled theme keeps its window face. */
  variant?: PanelVariant;
  /** The panel's content. */
  children?: Child;
}

/** A card: the theme's surface (or white, with variant="outline"), a hairline border and 12px corners, with an optional title (a subtitle under it, actions beside it) and caption. */
export default function Panel(props: PanelProps = {}): NurvusElement<HTMLElement, PanelProps> {
  return updatable(({ title, subtitle, actions, titleLevel = 3, caption, padding = 'medium', variant = 'default', children, className, ...rest }: PanelProps) => spawn({
    className: classNames(className, 'panel', CONSTANT.CLASS_PREFIX),
    'data-padding': padding,
    'data-variant': variant,
    ...rest,
    tag: 'section',
    // Same tests as the React Panel, so the same props give the same parts.
    children: [
      (title || subtitle || actions || children) && spawn({
        className: 'panel-body',
        children: [
          subtitle || actions
            ? spawn({
              className: 'panel-header',
              children: [
                (title || subtitle) && spawn({
                  className: 'panel-heading',
                  children: [
                    title && spawn({ tag: `h${titleLevel}`, className: 'panel-title', children: title }),
                    subtitle && spawn({ tag: 'p', className: 'panel-subtitle', children: subtitle }),
                  ],
                }),
                actions && spawn({ className: 'panel-actions', children: actions }),
              ],
            })
            : title && spawn({ tag: `h${titleLevel}`, className: 'panel-title', children: title }),
          children,
        ],
      }),
      caption && spawn({ className: 'panel-caption', children: caption }),
    ],
  }), props);
}
