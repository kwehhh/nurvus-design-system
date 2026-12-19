import { Platform } from 'react-native';

/**
 * A touch screen: a phone or tablet app, or a web page under a finger. The web parts ask `@media (pointer: coarse)`
 * for the same: a field's 16px words (iPhone zooms in on smaller), a control's 44 reach.
 */
export const touch = (): boolean => Platform.OS !== 'web' || !!(globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia?.('(pointer: coarse)').matches;
