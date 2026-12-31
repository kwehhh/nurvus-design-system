import React from 'react';
import dividerMetrics from './shared/dividerMetrics.json';
import { ICON_BESIDE_WORDS } from './shared/iconSize';

/** The height of a Divider's icon: give your own mark this height and let its width follow its shape. */
export const DIVIDER_ICON_HEIGHT = dividerMetrics.iconSize;
/** The height of a Menu row's icon. */
export const MENU_ICON_HEIGHT = 16;
/** The height of an EmptyState's icon, in its 48 circle. */
export const EMPTY_STATE_ICON_HEIGHT = 24;
/** The height of a Tag's icon beside text of this size (12 in a medium Tag): a named icon's box. */
export const tagIconHeight = (textPx: number): number => textPx * ICON_BESIDE_WORDS.box;

/**
 * An app's own mark where a part takes an icon (Divider, Tag, a Menu's row, EmptyState): the element is drawn at the
 * size the app gave it, never put in a square, and takes the words' colour as its `color` (react-native-svg's
 * currentColor) unless it has one. Give it the part's icon height and let its width follow its shape: the heights
 * are exported here.
 */
export function ownMark(mark: React.ReactElement, color: string): React.ReactElement {
  const props = mark.props as { color?: string };
  return props.color === undefined ? React.cloneElement(mark as React.ReactElement<{ color?: string }>, { color }) : mark;
}
