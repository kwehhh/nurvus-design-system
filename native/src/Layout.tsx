import React from 'react';
import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { toGrid, type LegacySpacing, type Spacing } from './shared/spacing';

export type { LegacySpacing, Spacing };

export interface LayoutProps extends ViewProps {
  /** `block` stacks the children top to bottom; `flex` puts them in a row. */
  display?: 'block' | 'flex';
  /** With `display="flex"`: `column` stacks the children instead of a row. */
  flexDirection?: 'row' | 'column';
  /** Space between the children, in px, from the 4px grid: 0, 2, 4, 8, 12, 16, 24, 32, 48 or 64. The old values (10, 13, 20, 30, 40) still work: they snap to the grid, with a console warning. */
  itemSpacing?: Spacing | LegacySpacing;
  /** With `display="flex"`: how the children line up across the row (CSS `align-items`). */
  alignItems?: 'flex-start' | 'center' | 'flex-end';
  /** With `display="flex"`: how the children spread along the row (CSS `justify-content`). */
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
  /** `block` makes every child `display: block` (e.g. links stacked one per line): each takes the whole width. */
  itemDisplay?: 'block';
  /** What to lay out. */
  children?: React.ReactNode;
  /** React Native styles, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Stacks its children in a column (`block`) or a row (`flex`) with even space between them, from the 4px spacing grid
 * (NURVUS's src/spacing.ts). A stacked child keeps its own width, as a button or a badge does in a page's flow; with
 * `itemDisplay="block"` each takes the whole width.
 */
export default function Layout({
  alignItems,
  display = 'block',
  flexDirection,
  justifyContent,
  itemDisplay,
  itemSpacing = 16,
  style,
  ...restProps
}: LayoutProps) {
  const row = display === 'flex' && flexDirection !== 'column';
  const layout: ViewStyle = {
    flexDirection: row ? 'row' : 'column',
    gap: toGrid(itemSpacing),
    alignItems: display === 'flex' ? (alignItems ?? 'stretch') : itemDisplay === 'block' ? 'stretch' : 'flex-start',
    ...(display === 'flex' && justifyContent ? { justifyContent } : null),
  };
  // A block on the web (a div, flex or not): the whole width of what holds it, as the web's Layout is, where a stacked
  // React Native child keeps its own width (without it, Progress's examples, maxWidth 360, draw only as wide as their words).
  return <View style={ [{ alignSelf: 'stretch' }, layout, style] } { ...restProps } />;
}
