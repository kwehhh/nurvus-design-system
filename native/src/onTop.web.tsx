import { createPortal } from 'react-dom';
import { View, type ViewStyle } from 'react-native';
import { WINDOW, type OnTopProps } from './onTopProps';

// The web's OnTop (a bundler for react-native-web takes a .web file first; Metro and Expo do). react-dom is already
// there wherever react-native-web is: it draws with it.
/**
 * Draws a small thing (a tooltip's bubble) over everything else on the page: at the end of the page's body, fixed in
 * the window, so nothing later on the page draws over it (every react-native-web View is a layer of its own, and a
 * bubble left inside one could not rise above the next). It is still the same part to React: the app's theme reaches
 * it, and a pointer on it has not left the part that showed it.
 */
export default function OnTop({ visible, keep, children }: OnTopProps) {
  const page = (globalThis as { document?: { body: unknown } }).document;
  if (!page || (!visible && !keep)) return null;
  return createPortal(
    <View style={ [WINDOW, { position: 'fixed' as ViewStyle['position'], zIndex: 1100 }, visible ? null : { display: 'none' }] }>{ children }</View>,
    page.body,
  );
}
