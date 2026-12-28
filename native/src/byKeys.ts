import { Platform } from 'react-native';

/**
 * Whether a part's focus is one to ring: on the web, only a focus the browser would ring itself (:focus-visible: the
 * keyboard reached it, or a script moved the focus there while the keyboard is in use). react-native-web says "focused"
 * for any focus, a press with a mouse included, so a ring drawn from that alone stays on a button after it is clicked,
 * as if the keyboard were on it. A part asks this as it draws: the element with the focus is then its own. On a phone
 * a focus is a keyboard's or a switch's, so it is always ringed.
 */
export function byKeys(focused: boolean | undefined): boolean {
  if (!focused) return false;
  if (Platform.OS !== 'web') return true;
  try {
    const el = (globalThis as { document?: { activeElement?: { matches?: (selector: string) => boolean } | null } }).document?.activeElement;
    return el?.matches ? el.matches(':focus-visible') : true;
  } catch {
    // A browser too old to know :focus-visible: ringed, as before.
    return true;
  }
}
