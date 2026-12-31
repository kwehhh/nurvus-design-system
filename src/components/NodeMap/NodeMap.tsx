import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Button from '../Button/Button';
import Loader from '../Loader/Loader';
import Panel from '../Panel/Panel';
import Tooltip from '../Tooltip/Tooltip';
import { newFieldId } from '../../fieldId';
import { placeFloat, followFloat } from '../../float';
import { NODE_MAP, NODE_MAP_MOTION } from '../../nodeMap';
import type { NodeMapLink, NodeMapNode, NodeMapPlaces } from '../../nodeMap';
import { nodeMapStage } from '../../nodeMapStage';
import type { NodeMapNodeStyle, NodeMapStage, NodeMapStageProps } from '../../nodeMapStage';
import './NodeMap.scss';

export type { NodeMapNode, NodeMapLink, NodeMapPlaces, NodeMapPlace, NodeMapMotionName } from '../../nodeMap';
export type { NodeMapNodeStyle } from '../../nodeMapStage';

export interface NodeMapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The things on the map. */
  nodes: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing: "Map of 34 notes and 51 links. The List shows the same notes." */
  label: string;
  /** How a node is drawn: a dot with its title under it (the default), or its title in a small card. */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes drift, from 0 (still) to 1: 0.25, calm, if you leave it out (`NODE_MAP_MOTION` has calm, medium and lively). */
  drift?: number;
  /** How far the nodes near a mouse move away from it, from 0 (not at all) to 1: 0.25, calm, if you leave it out. Under 0 they lean towards it. A finger does not hover, so a phone has none. */
  pointer?: number;
  /** Places the app saved (from `onPlacesChange`), by node id: those nodes are drawn there at once, and only the others are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled: save it on this device and hand it back as `places`. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is pressed, or Enter or Space is pressed on it. With `panel`, the press opens the Panel instead, and the app's own button in it does the opening. */
  onOpen?: (id: string) => void;
  /** What a pressed node's small Panel holds, under the node's title: a line and a button ("3 linked", Open). Left out, a press calls onOpen. */
  panel?: (node: NodeMapNode, close: () => void) => React.ReactNode;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: React.ReactNode;
  /** How tall the map is: a number is px, or any CSS length ("60vh"). 480 if you leave it out; never under 240. */
  height?: number | string;
  /** The wheel zooms only with ⌘, Alt or a pinch, and a plain wheel is the page's: for a map in a page that scrolls. */
  wheelNeedsKey?: boolean;
  /** The seed of the start places: the same nodes and seed give the same map. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in, for screen readers and its tooltip. "Zoom In" if you leave it out. */
  zoomInLabel?: string;
  /** The name of the button that zooms out. "Zoom Out" if you leave it out. */
  zoomOutLabel?: string;
  /** The button that stops the drift. "Pause" if you leave it out. */
  pauseLabel?: string;
  /** The same button once the drift is stopped. "Play" if you leave it out. */
  playLabel?: string;
  /** What the Loader says while a big map settles. "Arranging" if you leave it out. */
  settlingLabel?: string;
  /** What the keys do, read with the map. */
  keysLabel?: string;
  /** Custom class name. */
  className?: string;
}

const KEYS = 'Arrow keys move from one to the next, Enter opens, plus and minus zoom, 0 fits.';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const PANEL_FLOAT = { gap: NODE_MAP.panelGap, side: 'bottom' as const, align: 'center' as const, cut: false, fixed: true };

/** True while the reader asks for less motion. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    if (!query) return undefined;
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener?.('change', read);
    return () => query.removeEventListener?.('change', read);
  }, []);
  return reduced;
}

/**
 * A map of things joined by lines: each a dot with its title, or a small card, that drifts gently and moves a
 * little from the pointer. Drag moves it, the wheel or two fingers zoom it, Fit shows all of it, and a press on a
 * node opens it or a small Panel the app fills. It is drawn on one canvas and lays itself out, so 2,000 nodes stay
 * smooth; places can be saved and handed back, so the map is the same on the next visit. To a screen reader it is
 * a picture with your sentence, so pair it with a real list of the same things.
 */
export default function NodeMap({
  nodes = [],
  links = [],
  label,
  nodeStyle = 'dot',
  drift = NODE_MAP_MOTION.calm.drift,
  pointer = NODE_MAP_MOTION.calm.pointer,
  places,
  onPlacesChange,
  onOpen,
  panel,
  empty,
  height,
  wheelNeedsKey = false,
  seed,
  fitLabel = 'Fit',
  zoomInLabel = 'Zoom In',
  zoomOutLabel = 'Zoom Out',
  pauseLabel = 'Pause',
  playLabel = 'Play',
  settlingLabel = 'Arranging',
  keysLabel = KEYS,
  className,
  style,
  ...restProps
}: NodeMapProps) {
  const stageEl = React.useRef<HTMLDivElement>(null);
  const canvasEl = React.useRef<HTMLCanvasElement>(null);
  const anchorEl = React.useRef<HTMLSpanElement>(null);
  const panelEl = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<NodeMapStage | null>(null);
  const made = React.useRef('');
  if (!made.current) made.current = newFieldId('node-map');
  const [paused, setPaused] = React.useState(false);
  const [settling, setSettling] = React.useState(false);
  const [live, setLive] = React.useState('');
  const [open, setOpen] = React.useState<{ id: string; by: 'pointer' | 'key' } | null>(null);
  const reduced = useReducedMotion();
  const openNode = open ? nodes.find((node) => node.id === open.id) : undefined;
  const held = panel && openNode ? openNode.id : null;
  const has = nodes.length > 0;

  // The newest props, for the stage's calls: it is made once and told of changes, never made again.
  const latest = React.useRef({ onOpen, onPlacesChange, panel });
  latest.current = { onOpen, onPlacesChange, panel };
  const close = React.useCallback((refocus: boolean) => {
    setOpen(null);
    if (refocus) stage.current?.refocus();
  }, []);

  const stageProps: NodeMapStageProps = {
    nodes, links, nodeStyle, drift, pointer, places, seed, wheelNeedsKey, paused, held,
    onPress: (id, by) => {
      if (id === null) { setOpen(null); return; }
      if (latest.current.panel) setOpen((was) => (was && was.id === id ? null : { id, by }));
      else latest.current.onOpen?.(id);
    },
    onFocusNode: (node) => { if (node) setLive(node.label || node.title); },
    onSettling: setSettling,
    onPlacesChange: (all) => latest.current.onPlacesChange?.(all),
    onMove: () => setOpen(null),
  };

  // The stage: made when there is a canvas (there are nodes), told of every change after.
  React.useLayoutEffect(() => {
    if (!has || !stageEl.current || !canvasEl.current) return undefined;
    const made = nodeMapStage(stageEl.current, canvasEl.current, anchorEl.current, stageProps);
    stage.current = made;
    return () => { made.destroy(); stage.current = null; setSettling(false); };
  }, [has]);
  React.useLayoutEffect(() => { stage.current?.update(stageProps); });

  // The Panel: beside its node, bound by the window alone, and followed while it is open. Opened with a key, the
  // focus goes into it; Escape closes it and hands the focus back to the map; a press anywhere else closes it.
  React.useLayoutEffect(() => {
    if (!held) return undefined;
    placeFloat(anchorEl.current, panelEl.current, PANEL_FLOAT);
    return followFloat(anchorEl.current, panelEl.current, PANEL_FLOAT);
  }, [held]);
  React.useEffect(() => {
    if (!held) return undefined;
    if (open && open.by === 'key') (panelEl.current?.querySelector<HTMLElement>(FOCUSABLE) || panelEl.current)?.focus();
    const away = (event: PointerEvent) => {
      const at = event.target as Node;
      if (panelEl.current?.contains(at) || stageEl.current?.contains(at)) return;
      setOpen(null);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [held]);

  const drifts = drift > 0 && !reduced;
  return (
    <div
      className={ classNames(className, 'node-map', CONSTANT.CLASS_PREFIX) }
      style={ height === undefined ? style : { '--node-map-height': typeof height === 'number' ? `${height}px` : height, ...style } as React.CSSProperties }
      { ...restProps }
    >
      { !has ? <div className="node-map-empty">{ empty }</div> : (
        <React.Fragment>
          <div ref={ stageEl } className="node-map-stage" tabIndex={ 0 } role="img" aria-label={ label } aria-describedby={ `${made.current}-keys` }>
            <canvas ref={ canvasEl } className="node-map-canvas" aria-hidden="true" />
            <span ref={ anchorEl } className="node-map-anchor" hidden />
          </div>
          <p id={ `${made.current}-keys` } className="node-map-keys">{ keysLabel }</p>
          <p className="node-map-live" aria-live="polite">{ live }</p>
          <div className="node-map-settling" hidden={ !settling }><Loader size={ 24 } label={ settlingLabel } /></div>
          <div className="node-map-controls">
            <Button htmlType="button" type="outline" size="small" hidden={ !drifts } onClick={ () => setPaused((was) => !was) }>{ paused ? playLabel : pauseLabel }</Button>
            <Tooltip id={ `${made.current}-out` } content={ zoomOutLabel } placement="top">
              <Button htmlType="button" type="outline" size="small" icon="zoom-out" aria-label={ zoomOutLabel } onClick={ () => stage.current?.zoom(-1) } />
            </Tooltip>
            <Tooltip id={ `${made.current}-in` } content={ zoomInLabel } placement="top">
              <Button htmlType="button" type="outline" size="small" icon="zoom-in" aria-label={ zoomInLabel } onClick={ () => stage.current?.zoom(1) } />
            </Tooltip>
            <Button htmlType="button" type="outline" size="small" onClick={ () => stage.current?.fit() }>{ fitLabel }</Button>
          </div>
          { held && openNode && panel ? (
            <div
              ref={ panelEl }
              className="node-map-panel"
              role="dialog"
              aria-label={ openNode.label || openNode.title }
              tabIndex={ -1 }
              onKeyDown={ (event) => { if (event.key === 'Escape') { event.stopPropagation(); close(true); } } }
            >
              <Panel title={ openNode.title } titleSize="small" titleLevel={ 3 } padding="small" variant="outline">
                { panel(openNode, () => close(open ? open.by === 'key' : false)) }
              </Panel>
            </div>
          ) : null }
        </React.Fragment>
      ) }
    </div>
  );
}
