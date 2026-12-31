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
import type { NodeMapLink, NodeMapNode, NodeMapOpening, NodeMapPlaces } from '../nodeMap';
import { nodeMapStage } from '../nodeMapStage';
import type { NodeMapNodeStyle, NodeMapStage, NodeMapStageProps } from '../nodeMapStage';
import type { NodeMapDotSizes, NodeMapUnravelTiming } from '../nodeMap';
import '../components/NodeMap/NodeMap.scss';

export type { NodeMapNode, NodeMapLink, NodeMapPlaces, NodeMapPlace, NodeMapMotionName } from '../nodeMap';
export type { NodeMapNodeStyle } from '../nodeMapStage';
export type { NodeMapDotSizes, NodeMapUnravelTiming, NodeMapOpening, NodeMapRect } from '../nodeMap';

export interface NodeMapProps extends ElementProps {
  /** The things on the map. */
  nodes?: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label?: string;
  /** How a node is drawn: by the zoom ("auto", the default: dots, dots with titles, small cards, and your full cards with renderNode), or always "dot" or "card". */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes move by themselves, from 0 (the default: nothing moves by itself) to 1. */
  drift?: number;
  /** How far the nodes near a mouse ease away from it, from 0 to 1: 0.5 if you leave it out. */
  pointer?: number;
  /** Nodes too near each other to tell apart are one body with their count. On if you leave it out. */
  clusters?: boolean;
  /** What a screen reader hears for a body of several nodes. "12 items" if you leave it out. */
  clusterLabel?: (count: number) => string;
  /** Where a pressed body opens: "place" (the default), the map zooms about the body where it is, so its nodes come apart under the pointer and what is round them stays where it was; "middle", its nodes are brought to the middle of the map. */
  clusterOpen?: 'place' | 'middle';
  /** How the nodes of a body just opened are marked, so the eye finds them: "wash" (the default), the hover wash for 1.6 s; "pulse", a ring in the accent that grows and fades over 0.6 s; "none". */
  clusterMark?: 'wash' | 'pulse' | 'none';
  /** A pressed body comes apart whole in one press ("whole", the default) or one step at a time, about twice the zoom a press, to the smaller bodies inside it ("double"). */
  clusterSteps?: 'whole' | 'double';
  /** The closest Fit and the first view go: 2 (200%) if you leave it out, so a map of a few nodes fills its room as small cards. 1 keeps it at 100% at the most. */
  fitMax?: number;
  /** What a drag with a mouse does beside moving the map. Left out, nothing: a drag moves the map. "shift": a drag with Shift held draws a box, and the nodes in it are selected. "drag": a drag from an empty spot draws the box, and the map is moved with Space held, the middle button, a drag that starts on a node, or two fingers. A finger always moves the map. */
  dragSelect?: false | 'shift' | 'drag';
  /** Called with the ids of the nodes a box has selected, each time that changes, and with none when a press on an empty spot or Escape lets go of them. */
  onSelection?: (ids: string[]) => void;
  /** What a screen reader hears when the selection changes: `(count) => \`${count} notes selected\``. "3 selected" if you leave it out. */
  selectedLabel?: (count: number) => string;
  /** When a pressed node opens. "press" (the default): at once. "arrive": the map first brings it to the middle, one level closer, over 280 ms, and opens it when it is there (at once when less motion is asked for). "second": the first press only brings it there, and a second press on it, or Enter, opens it. */
  openOn?: 'press' | 'arrive' | 'second';
  /** A map that places its own nodes opens from a ball of them, once (it sits 1.5 s, all there after 3 s). On if you leave it out; `{ hold, stagger, travel }` (ms) gives your own timing. */
  unravel?: boolean | NodeMapUnravelTiming;
  /** A dot grows with how many links its node has, so the nodes many lead to read as the bigger ones: 4 across with no link to 24 at 16 links or more, by the links' root. On if you leave it out; `{ from, to, links, curve }` gives your own sizes (`curve` "root" or "line"); `false` makes every dot 8. A press reaches the whole of a big dot, and a small one keeps a reach of 12 (22 under a finger). */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** Your own full card for a node, in the page over the map from 300% zoom. `active`: it is the one the keys or the pointer are on. */
  renderNode?: (node: NodeMapNode, state: { active: boolean }) => Child;
  /** Places the app saved (from onPlacesChange), by node id: only the other nodes are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is opened, and with where it is drawn then: `rect` (in the window, as getBoundingClientRect gives: its full card, its small card, or the square round its dot) and `by` ("pointer" or "key"), so a window can grow out of the node. */
  onOpen?: (id: string, at: NodeMapOpening) => void;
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
  /** With wheelNeedsKey, what the map says the first time a plain wheel is turned over it. */
  wheelHintLabel?: string;
}

type Root = NurvusElement<HTMLDivElement, NodeMapProps>;

const KEYS = 'Arrow keys move from one to the next, Enter opens, plus and minus zoom, 0 fits, Escape steps back out.';
const TOGETHER = (count: number) => `${count} items`;
const SELECTED = (count: number) => `${count} selected`;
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
  let cardsEl: HTMLDivElement;
  let hintEl: HTMLParagraphElement;
  let hintTimer = 0;
  // The full cards in the page, by node id, and which was the active one when each was made.
  const cardOf = new Map<string, { el: HTMLDivElement; active: boolean }>();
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
    const {
      nodes = [], links = [], nodeStyle = 'auto', drift = NODE_MAP_MOTION.pointer.drift, pointer = NODE_MAP_MOTION.pointer.pointer,
      clusters = true, clusterOpen, clusterMark, clusterSteps, fitMax, dragSelect, openOn, unravel = true, sizeByLinks = true, places, seed, wheelNeedsKey = false,
    } = now;
    return {
      nodes, links, nodeStyle, drift, pointer, clusters, clusterOpen, clusterMark, clusterSteps, fitMax, dragSelect, openOn, unravel, sizeByLinks, full: !!now.renderNode, places, seed, wheelNeedsKey, paused,
      held: open ? open.id : null,
      onPress: (id, by, rect) => {
        if (id === null) { if (open) setOpen(null); return; }
        if (now.panel) setOpen(open && open.id === id ? null : { id, by });
        else now.onOpen?.(id, { rect: rect || { x: 0, y: 0, width: 0, height: 0 }, by });
      },
      onSelect: (ids) => { if (live) live.textContent = (now.selectedLabel || SELECTED)(ids.length); now.onSelection?.(ids); },
      onFocusNode: (node, together) => { if (node && live) live.textContent = together > 1 ? (now.clusterLabel || TOGETHER)(together) : node.label || node.title; },
      onSettling: (on) => { if (settling) settling.hidden = !on; },
      onPlacesChange: (all) => now.onPlacesChange?.(all),
      onMove: () => { if (open) setOpen(null); },
      onCards: showCards,
      onHint: () => {
        hintEl.hidden = false;
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => { hintEl.hidden = true; }, NODE_MAP.hintShowMs) as unknown as number;
      },
    };
  }
  /** The full cards the stage asks for: made once each and kept while asked for; made again when one becomes the active one or stops being it. */
  function showCards(ids: string[], active: string | null): void {
    const render = now.renderNode;
    const want = new Set(render ? ids : []);
    cardOf.forEach((had, id) => { if (!want.has(id)) { had.el.remove(); cardOf.delete(id); } });
    if (render) {
      ids.forEach((id) => {
        const node = (now.nodes || []).find((each) => each.id === id);
        if (!node) return;
        const had = cardOf.get(id);
        if (had && had.active === (id === active)) return;
        const el = spawn<HTMLDivElement>({ className: 'node-map-card', 'data-node': id, role: 'group', 'aria-label': node.label || node.title, children: render(node, { active: id === active }) });
        if (had) had.el.replaceWith(el); else cardsEl.appendChild(el);
        cardOf.set(id, { el, active: id === active });
      });
      // In the order asked for (the nodes' own), so the page's order does not follow the map as it moves.
      ids.forEach((id) => { const had = cardOf.get(id); if (had) cardsEl.appendChild(had.el); });
    }
    stage?.cards();
  }
  /** The words and what shows of the buttons, in place. */
  function dress(): void {
    const { label = '', drift = NODE_MAP_MOTION.pointer.drift, fitLabel = 'Fit', pauseLabel = 'Pause', playLabel = 'Play', keysLabel = KEYS } = now;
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
      clusters, clusterOpen, clusterMark, clusterSteps, fitMax, dragSelect, onSelection, selectedLabel, openOn, clusterLabel, unravel, sizeByLinks, renderNode,
      fitLabel = 'Fit', zoomInLabel = 'Zoom In', zoomOutLabel = 'Zoom Out', pauseLabel = 'Pause', playLabel, settlingLabel = 'Arranging', keysLabel = KEYS,
      wheelHintLabel = 'Hold Alt and scroll to zoom',
      className, style, ...rest
    } = next;
    const has = nodes.length > 0;
    // What the shell is made from: when none of it has changed, the map is told of the change and stays as it is.
    const key = JSON.stringify([has, className, style, height, zoomInLabel, zoomOutLabel, settlingLabel, wheelHintLabel, Object.keys(rest).map((name) => [name, typeof rest[name] === 'function' ? 'fn' : rest[name]])]);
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
    cardOf.clear();
    clearTimeout(hintTimer);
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
    cardsEl = spawn<HTMLDivElement>({ className: 'node-map-cards' });
    hintEl = spawn<HTMLParagraphElement>({ tag: 'p', className: 'node-map-hint', 'aria-hidden': 'true', hidden: true, children: wheelHintLabel });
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
      children: [stageEl, cardsEl, keys, live, hintEl, settling, { className: 'node-map-controls', children: [pause, zoom(-1, zoomOutLabel), zoom(1, zoomInLabel), fit] }],
    });
    dress();
    still?.addEventListener?.('change', onStill);
    stage = nodeMapStage(stageEl, canvas, anchorEl, { ...stageProps(), places: kept ? { ...kept, ...(places || {}) } : places }, cardsEl);
    return root;
  }, props);
}
