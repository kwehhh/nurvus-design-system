// The props a native NodeMap takes: the web's, by name. The rules and numbers are here already (shared/nodeMap.ts,
// copied by machine); the part that draws them is not, because it needs a drawing layer this package does not ask an
// app for yet (see the README, "NodeMap"). Kept here so an app that draws the map itself types it as the part will
// be typed, and so the native part, when it comes, changes nothing in the app.
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { NodeMapDotSizes, NodeMapLink, NodeMapNode, NodeMapPlaces, NodeMapUnravelTiming } from './shared/nodeMap';

/** How a node is drawn: by the zoom ("auto": dots, dots with titles, small cards, the app's full cards), or always a dot or a small card. */
export type NodeMapNodeStyle = 'auto' | 'dot' | 'card';
/** Where a body is drawn: at the middle of its nodes, or on its lead node. */
export type NodeMapClustersAt = 'middle' | 'lead';
/** Which nodes are full cards at the closest zoom: those with room, the active one alone, or the 12 nearest the middle. */
export type NodeMapFullCards = 'apart' | 'active' | 'all';

export interface NodeMapProps {
  /** The things on the map. */
  nodes: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label: string;
  /** How a node is drawn: by the zoom ("auto", the default), or always "dot" or "card". */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes move by themselves, from 0 (the default: nothing moves by itself) to 1. */
  drift?: number;
  /** Nodes too near each other to tell apart are one body with their count. On if you leave it out. */
  clusters?: boolean;
  /** What a screen reader hears for a body of several nodes. */
  clusterLabel?: (count: number) => string;
  /** Where a body is drawn: its nodes' middle (the default) or its lead node. */
  clustersAt?: NodeMapClustersAt;
  /** A map that places its own nodes opens from a ball of them, once. On if you leave it out; an object gives its timing in ms. */
  unravel?: boolean | NodeMapUnravelTiming;
  /** A dot grows with how many links its node has: true is 8 to 16 at 8 links; an object gives the sizes. */
  sizeByLinks?: boolean | NodeMapDotSizes;
  /** Which nodes are full cards at the closest zoom. "apart" if you leave it out. */
  fullCards?: NodeMapFullCards;
  /** Your own full card for a node, from 300% zoom. `active`: it is the one being used. */
  renderNode?: (node: NodeMapNode, state: { active: boolean }) => ReactNode;
  /** Places the app saved (from onPlacesChange), by node id: only the other nodes are placed. */
  places?: NodeMapPlaces;
  /** Called with every node's place once new nodes have settled. */
  onPlacesChange?: (places: NodeMapPlaces) => void;
  /** Called with a node's id when it is pressed. With `panel`, the press opens the Panel instead. */
  onOpen?: (id: string) => void;
  /** What a pressed node's small Panel holds, under the node's title. */
  panel?: (node: NodeMapNode, close: () => void) => ReactNode;
  /** What is drawn when there are no nodes: the app's EmptyState. */
  empty?: ReactNode;
  /** How tall the map is, in px. 480 if you leave it out; never under 240. */
  height?: number;
  /** The seed of the start places. */
  seed?: number;
  /** The name of the button that shows every node. "Fit" if you leave it out. */
  fitLabel?: string;
  /** The name of the button that zooms in. */
  zoomInLabel?: string;
  /** The name of the button that zooms out. */
  zoomOutLabel?: string;
  /** The button that stops the drift. */
  pauseLabel?: string;
  /** The same button once the drift is stopped. */
  playLabel?: string;
  /** What the Loader says while a big map settles. */
  settlingLabel?: string;
  /** React Native styles, where the web has className. */
  style?: StyleProp<ViewStyle>;
}
