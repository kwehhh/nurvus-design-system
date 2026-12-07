import type { IconName } from '../../icons';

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
