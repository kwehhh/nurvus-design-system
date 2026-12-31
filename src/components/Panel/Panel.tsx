import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import { newFieldId } from '../../fieldId';
import './Panel.scss';

export type PanelPadding = 'none' | 'small' | 'medium';
export type PanelTitleLevel = 2 | 3 | 4 | 5 | 6;
export type PanelTitleSize = 'medium' | 'small';
export type PanelVariant = 'default' | 'outline' | 'gradient';

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Heading at the top of the panel. */
  title?: React.ReactNode;
  /** A line under the title, in muted caption type: what the panel shows, or its period ("Last 30 days"). */
  subtitle?: React.ReactNode;
  /** Controls at the right of the title (a toggle, a link, a small button); they wrap under it when there's no room. */
  actions?: React.ReactNode;
  /** The title's heading level, so the page's headings go in order (an h2 page section, an h4 inside one): 3 if you leave it out. */
  titleLevel?: PanelTitleLevel;
  /** The title's size: medium (18 on 24, a window's title; the default) or small (16 on 24, the body's size at the title's weight), for a card among many on a dense page, where a row of 18s shouts. */
  titleSize?: PanelTitleSize;
  /** Footer line under a hairline, in caption type. */
  caption?: React.ReactNode;
  /** Inner spacing: none (e.g. a full-bleed image), small (12px) or medium (16px). On a phone small and medium are both 8px. */
  padding?: PanelPadding;
  /** Fill: default (the theme's surface: grey on a white page in a light theme) or outline (white with a hairline in a light theme, the raised card in a dark one: `--nv-raised`, as Button's outline), for panels on a tinted page or panels that hold grey parts, so nothing sits grey on grey. A bevelled theme keeps its window face. gradient: the card fades from top to foot, from `--nv-raised` to `--nv-shade` (white to the grey card in a light theme, the card to the page in a dark one), for a page of figures and charts; one fill on a screen. */
  variant?: PanelVariant;
  /**
   * The card's colour instead of the theme's surface: any colour CSS takes, from the app (a note's colour). Pick one the
   * theme's text reads on, in every theme the app has: the words keep the theme's text colour. The hairline stays.
   */
  fill?: string;
  /**
   * Makes the whole card a thing to press (a note that opens): a press anywhere on it but its own controls calls this.
   * A real button covers the card under its content, first in the Tab order, named by the title (or `pressLabel`); the
   * card washes on hover and press and shows the focus ring. Buttons, links and fields inside keep working on their own.
   */
  onPress?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** With onPress: what a screen reader calls the press ("Open Groceries"). Left out, the title names it (with no title, what the card says). */
  pressLabel?: string;
  /** The panel's content. */
  children?: React.ReactNode;
  /** Custom class name. */
  className?: string;
}

/**
 * A card: the theme's surface (white with variant="outline", fading from top to foot with
 * variant="gradient"), a hairline
 * border and 12px corners, with an optional title and a caption footer. Use it to group related content. A
 * subtitle under the title and actions beside it
 * make a header row; titleLevel sets its heading. `fill` gives it the app's
 * colour and `onPress` makes the whole card a thing to press, its own
 * controls still working inside it.
 */
export default function Panel({
  title,
  subtitle,
  actions,
  titleLevel = 3,
  titleSize = 'medium',
  caption,
  padding = 'medium',
  variant = 'default',
  fill,
  onPress,
  pressLabel,
  children,
  className,
  style,
  ...restProps
}: PanelProps) {
  // An id, made once and only for a card to press: the press is labelled by the title (or, with neither, the body).
  const made = React.useRef('');
  if (onPress && !made.current) made.current = newFieldId('panel');
  const pid = made.current;
  const titleId = onPress && title ? `${pid}-title` : undefined;
  const bodyId = onPress && !title && !pressLabel ? `${pid}-body` : undefined;
  const heading = (props: { className: string }) => React.createElement(`h${titleLevel}`, { ...props, id: titleId }, title);
  return (
    <section
      className={ classNames(className, 'panel', CONSTANT.CLASS_PREFIX) }
      data-padding={ padding }
      data-title-size={ titleSize === 'small' ? 'small' : undefined }
      data-variant={ variant }
      data-pressable={ onPress ? true : undefined }
      style={ fill ? { '--panel-fill': fill, ...style } as React.CSSProperties : style }
      { ...restProps }
    >
      { onPress ? (
        <button type="button" className="panel-press" aria-label={ pressLabel } aria-labelledby={ pressLabel ? undefined : titleId ?? bodyId } onClick={ onPress } />
      ) : null }
      { (title || subtitle || actions || children) && (
        <div className="panel-body" id={ bodyId }>
          { subtitle || actions ? (
            <div className="panel-header">
              { title || subtitle ? (
                <div className="panel-heading">
                  { title && heading({ className: 'panel-title' }) }
                  { subtitle && <p className="panel-subtitle">{ subtitle }</p> }
                </div>
              ) : null }
              { actions && <div className="panel-actions">{ actions }</div> }
            </div>
          ) : title && heading({ className: 'panel-title' }) }
          { children }
        </div>
      ) }
      { caption && <div className="panel-caption">{ caption }</div> }
    </section>
  );
}
