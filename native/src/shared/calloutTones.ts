// COPIED by native/build.mjs from NURVUS's src/components/Callout/tones.ts, as it is but its imports (../../icons -> ./icons).
// Do not edit: change src/components/Callout/tones.ts, then `npm run copy` in native/.
import type { IconName } from './icons';

/** info, success, warning or danger: the color, the icon and how it is announced. */
export type CalloutTone = 'info' | 'success' | 'warning' | 'danger';

/**
 * Each tone's icon: the words say it, the icon and color only draw the eye (WCAG 1.4.1).
 * Shared by the React Callout and its Respawn twin, so it holds no React.
 */
export const CALLOUT_ICON: Record<CalloutTone, IconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  danger: 'error',
};
