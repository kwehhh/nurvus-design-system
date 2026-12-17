import { themes, DEFAULT_THEME, Theme } from './themes';

/** localStorage key that remembers the chosen theme. */
export const THEME_STORAGE_KEY = 'nurvus.theme';

/** Fired on the themed element (bubbles) after setTheme; detail = the theme. */
export const THEME_CHANGE_EVENT = 'nurvus:themechange';

/**
 * The themes setTheme('system') picks between when it is given no others:
 * Apollo White on a device in Light Mode, Tokyo Neon in Dark Mode.
 */
export const SYSTEM_THEMES = { light: 'apollo-white', dark: 'tokyo-neon' } as const;

export interface SetThemeOptions {
  /** The element to theme. Defaults to <html>; any element themes just that part of the page. */
  root?: HTMLElement;
  /** Save it as the visitor's choice (localStorage). Defaults to true. */
  persist?: boolean;
  /** With 'system': the theme for a device in Light Mode. Defaults to Apollo White. */
  light?: string;
  /** With 'system': the theme for a device in Dark Mode. Defaults to Tokyo Neon. */
  dark?: string;
}

/** A theme object by id, or undefined. */
export function getTheme(id: string | null | undefined): Theme | undefined {
  return themes.find((theme) => theme.id === id);
}

/** The theme currently applied to `root` (defaults to <html>). */
export function currentTheme(root: HTMLElement = document.documentElement): Theme {
  return (getTheme(root.getAttribute('data-theme')) || getTheme(DEFAULT_THEME)) as Theme;
}

const warned = new Set<string>();

/**
 * Only Apollo White ships in the core CSS; every other theme is its own file
 * (`import '@nurvus/ui/themes/tokyo-neon.css'`). Each theme block sets
 * --nv-theme-id, so after applying a theme we can tell whether its CSS is on
 * the page, and say which file to import when it isn't.
 */
function warnIfNotLoaded(root: HTMLElement, id: string) {
  if (warned.has(id) || typeof getComputedStyle !== 'function') return;
  const applied = getComputedStyle(root).getPropertyValue('--nv-theme-id').trim();
  if (applied && applied !== id) {
    warned.add(id);
    // eslint-disable-next-line no-console
    console.warn(`@nurvus/ui: the "${id}" theme's CSS isn't loaded, so the page still shows "${applied}". Add: import '@nurvus/ui/themes/${id}.css';`);
  }
}

function known(id: string): Theme {
  const theme = getTheme(id);
  if (!theme) throw new Error(`@nurvus/ui: unknown theme "${id}". Known: system, ${themes.map((t) => t.id).join(', ')}`);
  return theme;
}

function save(id: string) {
  try { window.localStorage.setItem(THEME_STORAGE_KEY, id); } catch (e) { /* storage blocked */ }
}

/** Puts the theme on `root`; `announce` also checks its CSS is loaded and fires THEME_CHANGE_EVENT. */
function apply(theme: Theme, root: HTMLElement, announce: boolean) {
  root.setAttribute('data-theme', theme.id);
  if (!announce) return;
  warnIfNotLoaded(root, theme.id);
  root.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: theme, bubbles: true }));
}

/** The elements whose theme follows the device, each with how to stop listening. */
const following = new WeakMap<HTMLElement, () => void>();

function stopFollowing(root: HTMLElement) {
  const stop = following.get(root);
  if (stop) { stop(); following.delete(root); }
}

/**
 * Applies `light` or `dark` by the device's setting, and again each time the
 * setting changes (a phone that goes dark at sunset), until setTheme is
 * called again on the same element.
 */
function follow(root: HTMLElement, light: Theme, dark: Theme, announce: boolean): Theme {
  stopFollowing(root);
  const media = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const pick = () => (media && media.matches ? dark : light);
  if (media) {
    const changed = () => apply(pick(), root, true);
    // Safari before 14 has only the older addListener.
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', changed);
      following.set(root, () => media.removeEventListener('change', changed));
    } else {
      media.addListener(changed);
      following.set(root, () => media.removeListener(changed));
    }
  }
  const theme = pick();
  apply(theme, root, announce);
  return theme;
}

/** Whether `root`'s theme (defaults to <html>) follows the device: setTheme('system') was the last choice. */
export function followsSystem(root: HTMLElement = document.documentElement): boolean {
  return following.has(root);
}

/**
 * Apply a theme. Sets data-theme on `root` (default <html>), which swaps every
 * --nv-* custom property underneath it. Pass any element as `root` to theme
 * just that part of the page; themes nest.
 *
 * 'system' follows the device: Apollo White in Light Mode, Tokyo Neon in Dark
 * Mode (or `light` and `dark`), switching when the device does. It is saved as
 * 'system', so the next visit follows the device too. Returns the theme
 * applied now.
 *
 *   setTheme('tokyo-neon');
 *   setTheme('apollo-white', { root: sidebarEl, persist: false });
 *   setTheme('system');
 *   setTheme('system', { light: 'dopamine', dark: 'nether' });
 */
export function setTheme(id: string, {
  root = document.documentElement, persist = true, light = SYSTEM_THEMES.light, dark = SYSTEM_THEMES.dark,
}: SetThemeOptions = {}): Theme {
  if (id === 'system') {
    const pair = [known(light), known(dark)];
    if (persist) save('system');
    return follow(root, pair[0], pair[1], true);
  }
  const theme = known(id);
  stopFollowing(root);
  if (persist) save(theme.id);
  apply(theme, root, true);
  return theme;
}

/**
 * Apply the saved theme, or `fallback` when nothing (valid) is saved. Only
 * needed for a default other than Apollo White set from code: the package
 * already restores a saved theme by itself when it loads.
 * `initTheme('system')`: follow the device until the visitor picks a theme.
 */
export function initTheme(fallback: string = DEFAULT_THEME, options: SetThemeOptions = {}): Theme {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(THEME_STORAGE_KEY); } catch (e) { /* storage blocked */ }
  const valid = saved === 'system' || !!getTheme(saved);
  return setTheme(valid ? (saved as string) : fallback, { persist: false, ...options });
}

/**
 * Runs once, when the package is imported: brings back the visitor's saved
 * theme (whatever setTheme saved last time), so an app needs no theme code at
 * all. 'system' saved: the page follows the device again. Nothing saved:
 * nothing changes, and the page shows its own data-theme, or Apollo White when
 * it has none (the CSS default). Skipped outside a browser (server rendering).
 */
function restoreSavedTheme() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(THEME_STORAGE_KEY); } catch (e) { return; /* storage blocked */ }
  const root = document.documentElement;
  if (saved === 'system') follow(root, known(SYSTEM_THEMES.light), known(SYSTEM_THEMES.dark), false);
  else if (saved && getTheme(saved)) root.setAttribute('data-theme', saved);
}

restoreSavedTheme();

export { themes, DEFAULT_THEME };
export type { Theme };
