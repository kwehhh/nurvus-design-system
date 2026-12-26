// What onTop.tsx (a phone) and onTop.web.tsx (the web) share: a file of its own, since on the web './onTop' is the web's.
import type React from 'react';
import type { ViewStyle } from 'react-native';

export interface OnTopProps {
  /** Whether it is on the screen. */
  visible: boolean;
  /** Kept on the page while not visible (the web only, where a control is described by a bubble that is not showing). */
  keep?: boolean;
  /** Called when the screen is pressed anywhere else, or Android's back button is. */
  onDismiss?: () => void;
  /** What to draw over the screen, placed by the window's own left and top. */
  children: React.ReactNode;
}

/** The whole window, and nothing in the way of a press that is not on what it holds (which says it takes presses itself). */
export const WINDOW: ViewStyle = { top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' };
