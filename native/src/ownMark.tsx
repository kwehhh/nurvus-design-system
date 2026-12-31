import React from 'react';
import dividerMetrics from './shared/dividerMetrics.json';

/** The height of a Divider's icon: give your own mark this height and let its width follow its shape. */
export const DIVIDER_ICON_HEIGHT = dividerMetrics.iconSize;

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
