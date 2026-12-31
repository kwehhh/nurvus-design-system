import classNames from 'classnames';
import CONSTANT from '../constants';
import { AnchorItem, AnchorPin, AnchorRail, ANCHOR_CAP, anchorRail, anchorDash, anchorAlong, anchorAtEnd, anchorFill, anchorDot, anchorCounts, anchorActive, anchorWhere, anchorEnds, anchorRest, anchorPin, anchorGo, anchorMeasure, anchorRowsDiffer } from '../anchor';
import Icon from './Icon';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Anchor/Anchor.scss';

export type { AnchorItem };

const SVG = 'http://www.w3.org/2000/svg';

export interface AnchorProps extends ElementProps {
  /** The sections, in page order: each an "#id" href, a label and a level (1, 2…). */
  items: AnchorItem[];
  /** The list's name: read to screen readers always, and drawn above the list when `showTitle` is set. */
  title?: string;
  /** Draws the title above the list. Off unless set: beside a page the list says what it is, and the heading only adds a line. */
  showTitle?: boolean;
  /** Prefix for the ids inside (the title is "<id>-title"). Defaults to "anchor". */
  id?: string;
  /** How far below the top a section's heading must be scrolled to count as "in view", in pixels. */
  offset?: number;
  /** The section in view, set by you (its href). Left out, the Anchor follows the scrolling itself. */
  current?: string;
  /** Scroll-spy inside this element instead of the page: an element or a CSS selector. */
  scrollRoot?: Element | string;
  /** Writes the section's #id in the address bar when one is picked. Turn off for hash routers. */
  updateHash?: boolean;
  /** Called when a row is picked, with its href. Call event.preventDefault() to handle it yourself. */
  onNavigate?: (href: string, event: MouseEvent) => void;
  /** Fills the rail with the accent from its start down to where the reading is, moving with the scrolling. */
  progress?: boolean;
  /** The marker beside the section being read: `bar` (a short bar beside its row) or `dot` (a dot that rides the rail with the scrolling). */
  marker?: 'bar' | 'dot';
  /** A row with rows under it says how many. */
  counts?: boolean;
  /** @deprecated The row being read has no wash at rest (its words and the short accent bar mark it). Ignored. */
  fade?: boolean;
}

/**
 * "On this page", the same markup as the React Anchor: the rail bends with the
 * nesting, the one section being read brightens and a short accent bar slides
 * along the rail beside it, in place (the element stays the same while you
 * scroll); the end dots are never lit, and no row has a fill at rest (keyboard
 * focus: the accent ring over the accent at 10%). A picked row stays lit until
 * you scroll yourself. Once it is on the page the rail is
 * drawn again from the rows as they are (a long title wraps to two lines). `progress` fills the rail down to where
 * you are, `marker: 'dot'` makes the marker a dot that rides the rail, `counts` says how many rows a row has under it.
 */
export default function Anchor(props: AnchorProps): NurvusElement<HTMLElement, AnchorProps> {
  return updatable(({
    items, title = 'On this page', showTitle = false, id = 'anchor', offset = 96, current, scrollRoot, updateHash = true, onNavigate, progress = false, marker = 'bar', counts = false, fade: _fade, className, ...rest
  }: AnchorProps) => {
    const controlled = current !== undefined;
    const levels = items.map((item) => item.level || 1);
    let rail: AnchorRail = anchorRail(levels);
    let rows: [number, number][] | null = null;
    const fixed = controlled ? Math.max(0, items.findIndex((item) => item.href === current)) : 0;
    let at = fixed;
    // Where the reading is (anchorWhere), and where it was when a row was picked.
    let where = fixed;
    let from = 0;
    // The scrolling's two ends ([lead, tail], anchorEnds): the marker starts on the rail's first dot and ends on its last.
    let ends: [number, number] = [1, 0];
    const follows = progress || marker === 'dot';
    const under = counts ? anchorCounts(levels) : null;
    let pin: AnchorPin | null = null;
    const links: HTMLElement[] = [];
    const alongOf = (i: number) => (controlled || !follows ? anchorAlong(rail, i) : anchorAlong(rail, Math.floor(where), where % 1, ends));
    const css = (d: { dasharray: string; dashoffset: number }) => ({ 'stroke-dasharray': d.dasharray, 'stroke-dashoffset': String(d.dashoffset) });
    const dashOf = (i: number) => css(marker === 'dot' ? anchorDot(rail, alongOf(i)) : anchorDash(rail, i));
    const fillOf = (i: number) => css(anchorFill(rail, alongOf(i)));
    const fill = progress ? spawn<any>({ tag: 'path', namespace: SVG, className: 'anchor-fill', d: rail.d, style: fillOf(at) }) : null;
    const thumb = spawn<any>({ tag: 'path', namespace: SVG, className: 'anchor-thumb', d: rail.d, style: dashOf(at) });
    const track = spawn<any>({ tag: 'path', namespace: SVG, className: 'anchor-track', d: rail.d });
    // The dot's glow when it comes to rest somewhere new (anchorRest): put under the dot, where it is, and played once.
    let svgEl: any = null;
    let glowing: any = null;
    const resting = marker === 'dot' && typeof window !== 'undefined' ? anchorRest(() => {
      if (!svgEl || !svgEl.isConnected) return;
      if (glowing) glowing.remove();
      glowing = spawn<any>({ tag: 'path', namespace: SVG, className: 'anchor-glow', d: rail.d, style: dashOf(at) });
      svgEl.insertBefore(glowing, thumb);
    }) : null;
    const caps = items.length ? [0, 1].map((k) => spawn<any>({ tag: 'circle', namespace: SVG, className: 'anchor-cap', cx: rail.caps[k][0], cy: rail.caps[k][1], r: String(ANCHOR_CAP) })) : [];
    // The rail's first dot in the line's colour, under what has been read (as the track is under the fill): the read dot
    // over it is then the fill's exact colour, and solid.
    const capUnder = progress && items.length ? spawn<any>({ tag: 'circle', namespace: SVG, className: 'anchor-cap', cx: rail.caps[0][0], cy: rail.caps[0][1], r: String(ANCHOR_CAP) }) : null;
    const mark = (i: number) => {
      at = i;
      const d = dashOf(i);
      thumb.style.setProperty('stroke-dasharray', d['stroke-dasharray']);
      thumb.style.setProperty('stroke-dashoffset', d['stroke-dashoffset']);
      if (resting) resting.at(alongOf(i), rows !== null);
      if (glowing) { glowing.style.setProperty('stroke-dasharray', d['stroke-dasharray']); glowing.style.setProperty('stroke-dashoffset', d['stroke-dashoffset']); }
      if (fill) { const f = fillOf(i); fill.style.setProperty('stroke-dasharray', f['stroke-dasharray']); fill.style.setProperty('stroke-dashoffset', f['stroke-dashoffset']); }
      // The rail's last dot is lit once the reading is on it (the very end of the scrolling).
      if (caps[1]) { if (follows && anchorAtEnd(rail, alongOf(i))) caps[1].setAttribute('data-end', 'true'); else caps[1].removeAttribute('data-end'); }
      links.forEach((link, k) => {
        link.setAttribute('data-active', String(k === i));
        if (k === i) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
    };

    const svg = spawn<any>({
      tag: 'svg',
      namespace: SVG,
      className: 'anchor-rail',
      viewBox: `0 0 ${rail.width} ${rail.height}`,
      style: { width: `${rail.width / 16}rem`, height: `${rail.height / 16}rem` },
      'aria-hidden': true,
      focusable: 'false',
      // As React draws it: what has been read (the fill and the rail's first dot) as one group, the marker last so it
      // covers a dot it is on.
      children: [track, fill ? capUnder : null, fill ? spawn<any>({ tag: 'g', namespace: SVG, className: 'anchor-read', children: [fill, caps[0]] }) : null, ...(fill ? caps.slice(1) : caps), thumb],
    });
    svgEl = svg;
    const list = spawn<HTMLElement>({
      tag: 'ul',
      className: 'anchor-list',
      children: items.map((item, i) => {
        const link = spawn({
          tag: 'a',
          className: 'anchor-link',
          href: item.href,
          title: item.label,
          'data-label': item.label,
          'data-active': i === at,
          'aria-current': i === at ? 'location' : undefined,
          events: {
            click: (event: MouseEvent) => {
              if (onNavigate) onNavigate(item.href, event);
              if (event.defaultPrevented) return;
              if (anchorGo(item.href, updateHash)) { event.preventDefault(); if (!controlled) { from = where; pin?.set(i); mark(i); } }
            },
          },
          children: spawn({ tag: 'span', className: 'anchor-label', ...(under && under[i] ? { 'data-count': String(under[i]) } : null), children: item.label }),
        });
        links.push(link);
        return spawn({ tag: 'li', style: { '--anchor-level': String((item.level || 1) - 1) }, children: link });
      }),
    });

    const el = spawn<HTMLElement>({
      tag: 'nav',
      className: classNames(className, 'anchor', CONSTANT.CLASS_PREFIX),
      ...(showTitle ? { 'aria-labelledby': `${id}-title` } : { 'aria-label': title }),
      ...(marker === 'dot' ? { 'data-marker': 'dot' } : null),
      ...(progress ? { 'data-progress': 'true' } : null),
      ...rest,
      children: [
        showTitle ? spawn({ tag: 'p', className: 'anchor-title', children: [Icon({ name: 'align-left', size: '1.125em' }), spawn({ tag: 'span', id: `${id}-title`, children: title })] }) : null,
        spawn({
          className: 'anchor-body',
          children: [svg, list],
        }),
      ],
    });

    // Once on the page, draw the rail again from the rows as they are (a title of two lines is a row of 48), and
    // again whenever the list changes size; stop once it is gone.
    if (typeof ResizeObserver !== 'undefined') {
      let drawn = false;
      const watch = new ResizeObserver(() => {
        if (!el.isConnected) { if (drawn) watch.disconnect(); return; }
        drawn = true;
        const next = anchorMeasure(list);
        if (!next || !anchorRowsDiffer(rows, next)) return;
        rows = next;
        rail = anchorRail(levels, rows);
        track.setAttribute('d', rail.d);
        thumb.setAttribute('d', rail.d);
        if (glowing) glowing.setAttribute('d', rail.d);
        if (fill) fill.setAttribute('d', rail.d);
        svg.setAttribute('viewBox', `0 0 ${rail.width} ${rail.height}`);
        svg.style.width = `${rail.width / 16}rem`;
        svg.style.height = `${rail.height / 16}rem`;
        caps.forEach((cap, k) => { cap.setAttribute('cx', String(rail.caps[k][0])); cap.setAttribute('cy', String(rail.caps[k][1])); });
        if (capUnder) { capUnder.setAttribute('cx', String(rail.caps[0][0])); capUnder.setAttribute('cy', String(rail.caps[0][1])); }
        mark(at);
      });
      watch.observe(list);
    }

    // Follow the scrolling once it is on the page (and stop once it is gone).
    if (!controlled && typeof window !== 'undefined') {
      let frame = 0;
      let seen = false;
      const root = () => (typeof scrollRoot === 'string' ? document.querySelector(scrollRoot) : scrollRoot || null);
      const update = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (!el.isConnected) { if (seen) { window.removeEventListener('scroll', update, true); window.removeEventListener('resize', update); pin?.stop(); } return; }
          seen = true;
          const kept = pin ? pin.get() : -1;
          const next = kept >= 0 ? kept : anchorActive(items, offset, root());
          const was = where;
          if (follows) where = anchorWhere(items, offset, root(), kept, from);
          const ended = ends;
          if (follows) ends = anchorEnds(items, offset, root(), kept);
          if (next !== at || where !== was || ends[0] !== ended[0] || ends[1] !== ended[1]) mark(next);
        });
      };
      pin = anchorPin(update);
      window.addEventListener('scroll', update, { passive: true, capture: true });
      window.addEventListener('resize', update);
      update();
    }
    return el;
  }, props);
}
