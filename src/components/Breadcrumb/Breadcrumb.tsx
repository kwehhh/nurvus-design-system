import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import Tooltip from '../Tooltip/Tooltip';
import Dropdown from '../Dropdown/Dropdown';
import { useFieldId } from '../../useFieldId';
import { breadcrumbCanFold, breadcrumbMore } from '../../breadcrumb';
import './Breadcrumb.scss';

export interface BreadcrumbItem {
  /** A stable name for the step: its key. */
  id: string;
  /** What the step says: the place's name. One line; past 240 wide it ends in an ellipsis and the whole of it is its tooltip. */
  label: string;
  /** Makes the step a link to this address. */
  href?: string;
  /**
   * Makes the step a button that calls this; with `href`, it is called first (call `event.preventDefault()` to go
   * there yourself, as a router does). The last step takes neither: it is where you are.
   */
  onSelect?: (event: React.MouseEvent<HTMLElement>) => void;
}

export interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
  /** The way here, from the top: each step a place that holds the next. The last is where you are and cannot be pressed. */
  items: BreadcrumbItem[];
  /** What screen readers call the landmark. Say what it is the way through when a page has more than one ("Meshes"). */
  label?: string;
  /** The name of the button that holds the steps folded away on a narrow row. */
  moreLabel?: string;
  /** Custom class name. */
  className?: string;
}

// A layout effect where there is a window; on a server, nothing to measure.
const useLayout = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

interface Fit { folded: number; tight: boolean; cut: string }
const WIDE: Fit = { folded: 0, tight: false, cut: '' };

/**
 * The way to where you are through places that hold one another: each
 * earlier step goes back out to it, the last is the current place. A nav
 * landmark holding an ordered list; the current step says so (aria-current).
 * One line, always: when the row is too narrow the middle steps fold into a
 * More menu, the first and the current one staying, and a long name ends in
 * an ellipsis with the whole of it as its tooltip.
 */
export default function Breadcrumb({ items, label = 'Breadcrumb', moreLabel = 'More', className, id, ...restProps }: BreadcrumbProps) {
  const rootId = useFieldId(id, 'breadcrumb');
  const nav = React.useRef<HTMLElement>(null);
  const list = React.useRef<HTMLOListElement>(null);
  const [fit, setFit] = React.useState<Fit>(WIDE);
  const steps = items || [];
  const most = breadcrumbCanFold(steps.length);
  const key = steps.map((item) => `${item.id}\u0000${item.label}`).join('\u0001');

  // New steps, or a new width: measured again from the whole row.
  useLayout(() => { setFit((now) => (now.folded || now.tight ? { ...WIDE, cut: now.cut } : now)); }, [key]);
  React.useEffect(() => {
    const el = nav.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let width = -1;
    const watch = new ResizeObserver(() => {
      const now = Math.round(el.clientWidth);
      if (width !== -1 && now !== width) setFit((was) => (was.folded || was.tight ? { ...WIDE, cut: was.cut } : was));
      width = now;
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // After every draw: while the steps are wider than the row, one more middle step folds into More (the one nearest the
  // start); with none left to fold, the first and the current step give up width. Then, which names are cut.
  useLayout(() => {
    const el = list.current;
    if (!el) return;
    const over = el.scrollWidth - el.clientWidth > 0.5;
    if (over && fit.folded < most) { setFit({ ...fit, folded: fit.folded + 1 }); return; }
    if (over && !fit.tight) { setFit({ ...fit, tight: true }); return; }
    const cut = Array.from(el.querySelectorAll<HTMLElement>('.breadcrumb-label')).filter((words) => words.scrollWidth > words.clientWidth).map((words) => words.getAttribute('data-id')).join('\u0001');
    if (cut !== fit.cut) setFit({ ...fit, cut });
  });

  if (!steps.length) return null;
  const folded = Math.min(fit.folded, most);
  const cut = fit.cut ? fit.cut.split('\u0001') : [];
  const separator = <span className="breadcrumb-sep" aria-hidden="true"><Icon name="chevron-right" /></span>;
  const go = (item: BreadcrumbItem) => (event: React.MouseEvent<HTMLElement>) => {
    if (item.onSelect) item.onSelect(event);
    if (item.href && !event.defaultPrevented) window.location.assign(item.href);
  };
  const step = (item: BreadcrumbItem, index: number) => {
    const last = index === steps.length - 1;
    const words = <span className="breadcrumb-label" data-id={ item.id }>{ item.label }</span>;
    const control = last ? <span className="breadcrumb-step" aria-current="page">{ words }</span>
      : item.href ? <a className="breadcrumb-step" href={ item.href } onClick={ item.onSelect }>{ words }</a>
        : <button type="button" className="breadcrumb-step" onClick={ item.onSelect }>{ words }</button>;
    return (
      <li key={ item.id } className="breadcrumb-item" data-keep={ index === 0 || last ? '' : undefined } hidden={ index >= 1 && index <= folded && !last }>
        { index > 0 ? separator : null }
        <Tooltip id={ `${rootId}-tip-${index}` } content={ item.label } disabled={ !cut.includes(item.id) }>{ control }</Tooltip>
      </li>
    );
  };
  return (
    <nav ref={ nav } id={ id } className={ classNames(className, 'breadcrumb', CONSTANT.CLASS_PREFIX) } aria-label={ label } data-tight={ fit.tight ? '' : undefined } { ...restProps }>
      <ol ref={ list } className="breadcrumb-list">
        { step(steps[0], 0) }
        { most > 0 ? (
          <li key="breadcrumb-more" className="breadcrumb-item breadcrumb-more" hidden={ folded === 0 }>
            { separator }
            <Dropdown
              id={ `${rootId}-more` }
              type="ghost"
              size="small"
              label={ <Icon name="more-horizontal" label={ moreLabel } /> }
              items={ breadcrumbMore(steps, folded).map((item) => ({ label: item.label, onSelect: go(item) })) }
            />
          </li>
        ) : null }
        { steps.slice(1).map((item, index) => step(item, index + 1)) }
      </ol>
    </nav>
  );
}
