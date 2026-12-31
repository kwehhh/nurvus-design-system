// The props a native NodeMap takes: the web's, by name. The rules and numbers are here already (shared/nodeMap.ts,
// copied by machine); the part that draws them is not, because it needs a drawing layer this package does not ask an
// app for yet (see the README, "NodeMap"). Kept here so an app that draws the map itself types it as the part will
// be typed, and so the native part, when it comes, changes nothing in the app.
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { NodeMapLink, NodeMapNode, NodeMapPlaces } from './shared/nodeMap';

/** How a node is drawn: a dot with its title under it, or its title in a small card. */
export type NodeMapNodeStyle = 'dot' | 'card';

export interface NodeMapProps {
  /** The things on the map. */
  nodes: NodeMapNode[];
  /** The lines between them: each from one node's id to another's, solid or dashed. */
  links?: NodeMapLink[];
  /** What the map is, as a sentence a screen reader hears in place of the drawing. */
  label: string;
  /** How a node is drawn: a dot with its title under it (the default), or its title in a small card. */
  nodeStyle?: NodeMapNodeStyle;
  /** How far the nodes drift, from 0 (still) to 1: 0.25, calm, if you leave it out. */
  drift?: number;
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
