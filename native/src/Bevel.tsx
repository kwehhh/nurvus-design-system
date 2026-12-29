import { createContext } from 'react';
import { View, type ViewStyle } from 'react-native';
import type { ThemeLook } from './theme';

/**
 * A title bar's fill (look.titleBar): its two colours left to right behind the bar's words, the web's
 * linear-gradient(90deg, from, to): a CSS background on the web (react-native-web passes it on), React Native's
 * experimental_backgroundImage on a phone (the new architecture), over the right (lighter) colour, which is what shows
 * where neither draws, as on the web (tools/look.mjs).
 */
export function TitleBarFill({ bar }: { bar: NonNullable<ThemeLook['titleBar']> }) {
  const to = bar.to ?? bar.from;
  const gradient = to === bar.from ? undefined : `linear-gradient(90deg, ${bar.from}, ${to})`;
  const style = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: to, ...(gradient ? { backgroundImage: gradient, experimental_backgroundImage: gradient } : null) } as ViewStyle;
  return <View pointerEvents="none" style={ style } />;
}

/** How far a frame's bevel reaches in: where a title bar starts (tools/look.mjs BEVEL_FRAME). */
export const BEVEL_FRAME = 3;

/** The words' colour of a title bar a part sits in (look.titleBar text): a ghost Button there draws in it (its Close). */
export const TitleBarInk = createContext<string | undefined>(undefined);

/**
 * How far a flush Button may hang where it sits, in px (Button.scss, --nurvus-button-flush-max): where a window
 * is less in than a Close's hang, its square stays inside the window and its icon is drawn the rest of the way off the
 * square's middle, the drawing still ending on the content's edge. A Modal and a Sheet set it; at 16 in they have room.
 */
export const FlushMax = createContext<number | undefined>(undefined);
