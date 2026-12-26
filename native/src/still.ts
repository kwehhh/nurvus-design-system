import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** What the device says right now, where it can be asked without waiting (the web's media query). */
const now = (): boolean => Platform.OS === 'web' && !!(globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Whether the phone (or the browser) asks for less motion (Reduce Motion, prefers-reduced-motion): then a part that
 * moves jumps to where it is going, or holds still. Follows the setting while the part is on screen.
 */
export function useStill(): boolean {
  const [still, setStill] = useState(now);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setStill(on); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on: boolean) => setStill(on));
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return still;
}
