import classNames from 'classnames';
import CONSTANT from '../constants';
import Button from './Button';
import Loader from './Loader';
import Panel from './Panel';
import Tooltip from './Tooltip';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import { newFieldId } from '../fieldId';
import { placeFloat, followFloat } from '../float';
import { NODE_MAP, NODE_MAP_MOTION } from '../nodeMap';
import type { NodeMapLink, NodeMapNode, NodeMapPlaces } from '../nodeMap';
import { nodeMapStage } from '../nodeMapStage';
import type { NodeMapNodeStyle, NodeMapStage, NodeMapStageProps } from '../nodeMapStage';
import '../components/NodeMap/NodeMap.scss';

export type { NodeMapNode, NodeMapLink, NodeMapPlaces, NodeMapPlace, NodeMapMotionName } from '../nodeMap';
export type { NodeMapNodeStyle } from '../nodeMapStage';

export interface NodeMapProps extends ElementProps {
  /** The things on the map. */
  nodes?: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label?: string;
  /** How a node is drawn: a dot with its title under it (the default), or its title in a small card. */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes drift, from 0 (still) to 1: 0.25, calm, if you leave it out. */
  drift?: number;
  /** How far the nodes near a mouse move away from it, from 0 to 1: 0.25, calm, if you leave it out. */
  pointer?: number;
  /** Places the app saved (from onPlacesChange), by node id: only the other nodes are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is pressed, or Enter or Space is pressed on it. With `panel`, the press opens the Panel instead. */
  onOpen?: (id: string) => void;
  /** What a pressed node's small Panel holds, under the node's title. Left out, a press calls onOpen. */
  panel?: (node: NodeMapNode, close: () => void) => Child;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: Child;
  /** How tall the map is: a number is px, or any CSS length. 480 if you leave it out; never under 240. */
  height?: number | string;
  /** The wheel zooms only with ⌘, Alt or a pinch, and a plain wheel is the page's. */
  wheelNeedsKey?: boolean;
  /** The seed of the start places: the same nodes and seed give the same map. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in. "Zoom In" if you leave it out. */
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
}

type Root = NurvusElement<HTMLDivElement, NodeMapProps>;

const KEYS = 'Arrow keys move from one to the next, Enter opens, plus and minus zoom, 0 fits.';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const PANEL_FLOAT = { gap: NODE_MAP.panelGap, side: 'bottom' as const, align: 'center' as const, cut: false, fixed: true };
const reducedQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);

/**
 * A map of things joined by lines, as plain DOM: the same markup, canvas and rules as the React NodeMap. update()
 * with new nodes, links, places or motion changes the map in place: nothing that is on it moves, only new nodes are
 * placed, and where it was moved and zoomed to is kept. update() with another className, style or height builds it
 * again, with every node where it was.
 */
export default function NodeMap(props: NodeMapProps = {}): Root {
  const made = newFieldId('node-map');
  // Kept from one update to the next: the map itself, and what its buttons and its Panel need.
  let root: HTMLDivElement | null = null;
  let shell = '';
  let stage: NodeMapStage | null = null;
  let now: NodeMapProps = props;
  let paused = false;
  let open: { id: string; by: 'pointer' | 'key' } | null = null;
  let panelEl: HTMLDivElement | null = null;
  let unfollow = () => {};
  let stageEl: HTMLDivElement;
  let anchorEl: HTMLSpanElement;
  let live: HTMLParagraphElement;
  let keys: HTMLParagraphElement;
  let settling: HTMLDivElement;
  let pause: ReturnType<typeof Button>;
  let fit: ReturnType<typeof Button>;
  const said = { pause: '', fit: '' };
  const still = reducedQuery();

  const away = (event: PointerEvent) => {
    const at = event.target as Node;
    if (panelEl?.contains(at) || stageEl?.contains(at)) return;
    setOpen(null);
  };
  function closePanel(): void {
    unfollow();
    unfollow = () => {};
    document.removeEventListener('pointerdown', away, true);
    panelEl?.remove();
    panelEl = null;
  }
  /** Opens the Panel on a node, or closes it (null); `refocus` hands the focus back to the map. */
  function setOpen(next: { id: string; by: 'pointer' | 'key' } | null, refocus = false): void {
    const node = next ? (now.nodes || []).find((each) => each.id === next.id) : undefined;
    closePanel();
    open = node && now.panel ? next : null;
    stage?.update(stageProps());
    if (refocus) stage?.refocus();
    if (!open || !node || !now.panel || !root) return;
    const by = open.by;
    panelEl = spawn<HTMLDivElement>({
      className: 'node-map-panel',
      role: 'dialog',
      'aria-label': node.label || node.title,
      tabindex: '-1',
      onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(null, true); } },
      children: Panel({ title: node.title, titleSize: 'small', titleLevel: 3, padding: 'small', variant: 'outline', children: now.panel(node, () => setOpen(null, by === 'key')) }),
    });
    root.appendChild(panelEl);
    placeFloat(anchorEl, panelEl, PANEL_FLOAT);
    unfollow = followFloat(anchorEl, panelEl, PANEL_FLOAT);
    if (by === 'key') (panelEl.querySelector<HTMLElement>(FOCUSABLE) || panelEl).focus();
    document.addEventListener('pointerdown', away, true);
  }

  function stageProps(): NodeMapStageProps {
    const { nodes = [], links = [], nodeStyle = 'dot', drift = NODE_MAP_MOTION.calm.drift, pointer = NODE_MAP_MOTION.calm.pointer, places, seed, wheelNeedsKey = false } = now;
    return {
      nodes, links, nodeStyle, drift, pointer, places, seed, wheelNeedsKey, paused,
      held: open ? open.id : null,
      onPress: (id, by) => {
        if (id === null) { if (open) setOpen(null); return; }
        if (now.panel) setOpen(open && open.id === id ? null : { id, by });
        else now.onOpen?.(id);
      },
      onFocusNode: (node) => { if (node && live) live.textContent = node.label || node.title; },
      onSettling: (on) => { if (settling) settling.hidden = !on; },
      onPlacesChange: (all) => now.onPlacesChange?.(all),
      onMove: () => { if (open) setOpen(null); },
    };
  }
  /** The words and what shows of the buttons, in place. */
  function dress(): void {
    const { label = '', drift = NODE_MAP_MOTION.calm.drift, fitLabel = 'Fit', pauseLabel = 'Pause', playLabel = 'Play', keysLabel = KEYS } = now;
    stageEl.setAttribute('aria-label', label);
    keys.textContent = keysLabel;
    // A Button's words change by update(), which puts a new button in the old one's place.
    const word = paused ? playLabel : pauseLabel;
    if (said.pause !== word) { said.pause = word; pause = pause.update({ children: word }); }
    if (said.fit !== fitLabel) { said.fit = fitLabel; fit = fit.update({ children: fitLabel }); }
    pause.hidden = !(drift > 0) || !!(still && still.matches);
  }
  const onStill = () => { if (root) dress(); };

  return updatable((next: NodeMapProps) => {
    now = next;
    const {
      nodes = [], links, label = '', nodeStyle, drift, pointer, places, onPlacesChange, onOpen, panel, empty, height, wheelNeedsKey, seed,
      fitLabel = 'Fit', zoomInLabel = 'Zoom In', zoomOutLabel = 'Zoom Out', pauseLabel = 'Pause', playLabel, settlingLabel = 'Arranging', keysLabel = KEYS,
      className, style, ...rest
    } = next;
    const has = nodes.length > 0;
    // What the shell is made from: when none of it has changed, the map is told of the change and stays as it is.
    const key = JSON.stringify([has, className, style, height, zoomInLabel, zoomOutLabel, settlingLabel, Object.keys(rest).map((name) => [name, typeof rest[name] === 'function' ? 'fn' : rest[name]])]);
    if (root && key === shell && has && stage) {
      if (open && !nodes.some((node) => node.id === open!.id)) setOpen(null);
      dress();
      stage.update(stageProps());
      return root;
    }
    // Built again: what was on the map keeps its place.
    const kept = stage ? stage.places() : undefined;
    closePanel();
    open = null;
    stage?.destroy();
    stage = null;
    still?.removeEventListener?.('change', onStill);
    shell = key;
    const tall = height === undefined ? null : typeof height === 'number' ? `${height}px` : height;
    const styled = tall === null ? style : typeof style === 'string' ? `--node-map-height: ${tall}; ${style}` : { '--node-map-height': tall, ...style };
    if (!has) {
      root = spawn<HTMLDivElement>({ className: classNames(className, 'node-map', CONSTANT.CLASS_PREFIX), style: styled, ...rest, tag: 'div', children: { className: 'node-map-empty', children: empty } });
      return root;
    }
    const canvas = spawn<HTMLCanvasElement>({ tag: 'canvas', className: 'node-map-canvas', 'aria-hidden': 'true' });
    anchorEl = spawn<HTMLSpanElement>({ tag: 'span', className: 'node-map-anchor', hidden: true });
    stageEl = spawn<HTMLDivElement>({ className: 'node-map-stage', tabindex: '0', role: 'img', 'aria-label': label, 'aria-describedby': `${made}-keys`, children: [canvas, anchorEl] });
    keys = spawn<HTMLParagraphElement>({ tag: 'p', id: `${made}-keys`, className: 'node-map-keys', children: keysLabel });
    live = spawn<HTMLParagraphElement>({ tag: 'p', className: 'node-map-live', 'aria-live': 'polite' });
    settling = spawn<HTMLDivElement>({ className: 'node-map-settling', hidden: true, children: Loader({ size: 24, label: settlingLabel }) });
    said.pause = pauseLabel;
    said.fit = fitLabel;
    pause = Button({ htmlType: 'button', type: 'outline', size: 'small', children: pauseLabel, onClick: () => { paused = !paused; dress(); stage?.update(stageProps()); } });
    fit = Button({ htmlType: 'button', type: 'outline', size: 'small', children: fitLabel, onClick: () => stage?.fit() });
    const zoom = (direction: 1 | -1, name: string) => Tooltip({
      id: `${made}-${direction > 0 ? 'in' : 'out'}`,
      content: name,
      placement: 'top',
      children: Button({ htmlType: 'button', type: 'outline', size: 'small', icon: direction > 0 ? 'zoom-in' : 'zoom-out', 'aria-label': name, onClick: () => stage?.zoom(direction) }),
    });
    root = spawn<HTMLDivElement>({
      className: classNames(className, 'node-map', CONSTANT.CLASS_PREFIX),
      style: styled,
      ...rest,
      tag: 'div',
      children: [stageEl, keys, live, settling, { className: 'node-map-controls', children: [pause, zoom(-1, zoomOutLabel), zoom(1, zoomInLabel), fit] }],
    });
    dress();
    still?.addEventListener?.('change', onStill);
    stage = nodeMapStage(stageEl, canvas, anchorEl, { ...stageProps(), places: kept ? { ...kept, ...(places || {}) } : places });
    return root;
  }, props);
}
