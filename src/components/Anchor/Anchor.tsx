import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { AnchorItem, AnchorPin, ANCHOR_CAP, anchorRail, anchorDash, anchorAlong, anchorAtEnd, anchorFill, anchorDot, anchorCounts, anchorActive, anchorWhere, anchorEnds, anchorRest, AnchorRest, anchorPin, anchorGo, anchorMeasure, anchorRowsDiffer } from '../../anchor';
import './Anchor.scss';

export type { AnchorItem };

export interface AnchorProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** The sections, in page order: each an "#id" href, a label and a level (1, 2…). */
  items: AnchorItem[];
  /** The list's name: read to screen readers always, and drawn above the list when `showTitle` is set. */
  title?: string;
  /** Draws the title above the list. Off unless set: beside a page the list says what it is, and the heading only adds a line. */
  showTitle?: boolean;
  /** Prefix for the ids inside (the title is "<id>-title"). Defaults to "anchor". */
  id?: string;
  /** How far below the top a section's heading must be scrolled to count as "in view", in pixels (room for a sticky header). */
  offset?: number;
  /** The section in view, set by you (its href). Left out, the Anchor follows the scrolling itself. */
  current?: string;
  /** Scroll-spy inside this element instead of the page: an element or a CSS selector. */
  scrollRoot?: Element | string;
  /** Writes the section's #id in the address bar when one is picked. Turn off for hash routers. */
  updateHash?: boolean;
  /** Called when a row is picked, with its href. Call event.preventDefault() to handle it yourself. */
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Fills the rail with the accent from its start down to where the reading is, moving with the scrolling. */
  progress?: boolean;
  /** The marker beside the section being read: `bar` (a short bar beside its row) or `dot` (a dot that rides the rail with the scrolling). */
  marker?: 'bar' | 'dot';
  /** A row with rows under it says how many. */
  counts?: boolean;
  /** @deprecated The row being read has no wash at rest (its words and the short accent bar mark it). Ignored. */
  fade?: boolean;
  /** Custom class name. */
  className?: string;
}

const rootOf = (scrollRoot?: Element | string): Element | null => (typeof scrollRoot === 'string' ? document.querySelector(scrollRoot) : scrollRoot || null);

// Measured after the first paint, before the browser shows it (and not on a server, where React warns of it).
const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

/**
 * The sections of a long page, the one being read marked as you scroll. Its
 * name ("On this page") is read to screen readers; `showTitle` draws it above
 * the list as well. A rail runs down beside the rows from a dot to a dot (never lit),
 * bending in and out with the nesting; that one row's name brightens and a
 * short accent bar slides along the rail to beside it. Every row is a ghost
 * button: no fill at rest, a wash under the pointer and a deeper one pressed;
 * with keyboard focus, the accent ring over the accent at 10%.
 * A long title wraps to a second line.
 * Picking a row scrolls to the section, moves focus there and keeps that row
 * lit until you scroll yourself. `progress` fills the rail down to where you are, `marker="dot"` makes the marker a
 * dot that rides the rail with the scrolling, and `counts` says how many rows a row has under it.
 */
export default function Anchor({
  items,
  title = 'On this page',
  showTitle = false,
  id = 'anchor',
  offset = 96,
  current,
  scrollRoot,
  updateHash = true,
  onNavigate,
  progress = false,
  marker = 'bar',
  counts = false,
  fade: _fade,
  className,
  ...restProps
}: AnchorProps) {
  const [spied, setSpied] = React.useState(0);
  // Where the reading is, a row and a part of the way on to the next (anchorWhere): only the fill and the dot follow it.
  const [where, setWhere] = React.useState(0);
  const whereNow = React.useRef(0);
  whereNow.current = where;
  // The scrolling's two ends ([lead, tail], anchorEnds): the marker starts on the rail's first dot and ends on its last.
  const [ends, setEnds] = React.useState<[number, number]>([1, 0]);
  // Where it was when a row was picked: the dot keeps pace with the scroll to that row from there.
  const from = React.useRef(0);
  const follows = progress || marker === 'dot';
  const controlled = current !== undefined;
  const fixed = Math.max(0, items.findIndex((item) => item.href === current));
  const at = controlled ? fixed : spied;
  // The rows as drawn ([top, height] each): a title of two lines makes a row of 48, and the rail follows it.
  const listRef = React.useRef<HTMLUListElement>(null);
  const [rows, setRows] = React.useState<[number, number][] | null>(null);
  const rail = anchorRail(items.map((item) => item.level || 1), rows);
  const along = controlled || !follows ? anchorAlong(rail, at) : anchorAlong(rail, Math.floor(where), where % 1, ends);
  const dash = marker === 'dot' ? anchorDot(rail, along) : anchorDash(rail, at);
  const fill = anchorFill(rail, along);
  const under = counts ? anchorCounts(items.map((item) => item.level || 1)) : null;
  const pin = React.useRef<AnchorPin | null>(null);
  // The dot glows once when it comes to rest somewhere new (anchorRest): a count, so each glow is a new element and plays.
  const [glows, setGlows] = React.useState(0);
  const rest = React.useRef<AnchorRest | null>(null);
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (!rest.current) rest.current = anchorRest(() => setGlows((n) => n + 1));
    rest.current.at(along, marker === 'dot' && rows !== null);
    return undefined;
  }, [along, marker, rows]);
  React.useEffect(() => () => rest.current?.stop(), []);
  // Another list (a new page under the same Anchor): arriving there is no glow.
  const listed = items.map((item) => item.href).join('|');
  React.useLayoutEffect(() => { rest.current?.again(); }, [listed]);

  const list = React.useRef(items);
  list.current = items;
  const hrefs = items.map((item) => item.href).join(' ');
  const labels = items.map((item) => item.label).join('\n');
  useLayout(() => {
    const ul = listRef.current;
    if (!ul) return undefined;
    const measure = () => { const next = anchorMeasure(ul); if (next) setRows((was) => (anchorRowsDiffer(was, next) ? next : was)); };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(ul);
    return () => watch.disconnect();
  }, [labels, hrefs]);

  // Follow the scrolling (unless the section in view is set from outside).
  React.useEffect(() => {
    if (controlled || typeof window === 'undefined') return undefined;
    const root = rootOf(scrollRoot);
    let frame = 0;
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { const kept = pins.get(); const next = kept >= 0 ? kept : anchorActive(list.current, offset, root); setSpied(next); if (follows) setWhere(anchorWhere(list.current, offset, root, kept, from.current)); if (follows) { const e = anchorEnds(list.current, offset, root, kept); setEnds((was) => (was[0] === e[0] && was[1] === e[1] ? was : e)); } }); };
    const pins = anchorPin(update);
    pin.current = pins;
    update();
    const target: EventTarget = root || window;
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); pins.stop(); pin.current = null; target.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [controlled, hrefs, offset, scrollRoot, follows]);

  const go = (href: string, i: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) onNavigate(href, event);
    if (event.defaultPrevented) return;
    if (anchorGo(href, updateHash)) { event.preventDefault(); if (!controlled) { from.current = whereNow.current; pin.current?.set(i); setSpied(i); } }
  };

  return (
    <nav
      className={ classNames(className, 'anchor', CONSTANT.CLASS_PREFIX) }
      aria-labelledby={ showTitle ? `${id}-title` : undefined }
      aria-label={ showTitle ? undefined : title }
      data-marker={ marker === 'dot' ? 'dot' : undefined }
      data-progress={ progress ? 'true' : undefined }
      { ...restProps }
    >
      { showTitle ? <p className="anchor-title"><Icon name="align-left" size="1.125em" /><span id={ `${id}-title` }>{ title }</span></p> : null }
      <div className="anchor-body">
        <svg className="anchor-rail" viewBox={ `0 0 ${rail.width} ${rail.height}` } style={ { width: `${rail.width / 16}rem`, height: `${rail.height / 16}rem` } } aria-hidden="true" focusable="false">
          <path className="anchor-track" d={ rail.d } />
          { /* The rail's first dot in the line's colour, under what has been read, as the track is under the fill: the read dot over it is then the fill's exact colour, and solid. */ }
          { items.length > 0 && progress && <circle className="anchor-cap" cx={ rail.caps[0][0] } cy={ rail.caps[0][1] } r={ ANCHOR_CAP } /> }
          { /* What has been read: the fill and, with it, the dot the rail starts from (one group, so where they overlap is not darker). */ }
          { progress ? (
            <g className="anchor-read">
              <path className="anchor-fill" d={ rail.d } style={ { strokeDasharray: fill.dasharray, strokeDashoffset: fill.dashoffset } } />
              { items.length > 0 && <circle className="anchor-cap" cx={ rail.caps[0][0] } cy={ rail.caps[0][1] } r={ ANCHOR_CAP } /> }
            </g>
          ) : null }
          { items.length > 0 && !progress && <circle className="anchor-cap" cx={ rail.caps[0][0] } cy={ rail.caps[0][1] } r={ ANCHOR_CAP } /> }
          { items.length > 0 && <circle className="anchor-cap" data-end={ follows && anchorAtEnd(rail, along) ? 'true' : undefined } cx={ rail.caps[1][0] } cy={ rail.caps[1][1] } r={ ANCHOR_CAP } /> }
          { /* The marker last, so it covers a dot it is on (the rail's first at the very start, its last at the very end). */ }
          { marker === 'dot' && glows > 0 ? <path key={ glows } className="anchor-glow" d={ rail.d } style={ { strokeDasharray: dash.dasharray, strokeDashoffset: dash.dashoffset } } /> : null }
          <path className="anchor-thumb" d={ rail.d } style={ { strokeDasharray: dash.dasharray, strokeDashoffset: dash.dashoffset } } />
        </svg>
        <ul className="anchor-list" ref={ listRef }>
          { items.map((item, i) => (
            <li key={ item.href } style={ { '--anchor-level': String((item.level || 1) - 1) } as React.CSSProperties }>
              <a
                className="anchor-link"
                href={ item.href }
                title={ item.label }
                data-label={ item.label }
                data-active={ i === at }
                aria-current={ i === at ? 'location' : undefined }
                onClick={ go(item.href, i) }
              >
                <span className="anchor-label" data-count={ under && under[i] ? under[i] : undefined }>{ item.label }</span>
              </a>
            </li>
          )) }
        </ul>
      </div>
    </nav>
  );
}
