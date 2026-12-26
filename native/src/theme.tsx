import React, { createContext, useContext } from 'react';
import { Platform, type TextStyle } from 'react-native';
import { THEMES, type ThemeDerived, type ThemeId, type ThemeLook, type ThemeRole } from './shared/themes';
import typeData from './shared/type.json';

export type { ThemeDerived, ThemeId, ThemeLook, ThemeRole };

/** A NURVUS theme as the parts draw it: its id, name, light or dark, every colour role and the colours worked out from them. */
export interface NurvusTheme {
  id: ThemeId;
  name: string;
  mode: 'light' | 'dark';
  colors: Record<ThemeRole | ThemeDerived, string>;
  /** What it sets besides colour (fonts, corners, bevel, title bars); empty for NURVUS's own look. */
  look: ThemeLook;
  /** A bevelled theme's edges as boxShadows (raised, pressed, field, default): the web's own. None without a bevel. */
  bevelShadows?: { raised: string; pressed: string; field: string; default: string };
}

/** A corner of `radius` in this look: times its corners (1 as drawn, 0 square). Circles and pills don't use it. */
export function corner(radius: number, look: ThemeLook): number {
  return radius * (look.corners ?? 1);
}

/** Every NURVUS theme, in its order (the same as the web's: src/themes/*.json). */
export const themes = THEMES as Record<ThemeId, NurvusTheme>;

/** The theme a part draws in with no NurvusProvider above it: Apollo White, as the web's :root. */
const NurvusContext = createContext<NurvusTheme>(themes['apollo-white']);

export type FontWeight = '400' | '500' | '600' | '700';
/**
 * A typeface the app has loaded (a phone has only the system's until it does, e.g. with expo-font): one family for
 * every weight ('Inter', a variable font), or one family per weight, as @expo-google-fonts names them:
 * `{ 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' }`.
 */
export type Face = string | Partial<Record<FontWeight, string>>;
/** The typefaces the parts draw in: NURVUS's sans (Inter) and mono (JetBrains Mono), as the app loaded them. */
export interface NurvusFonts {
  sans?: Face;
  mono?: Face;
  /** What you press (buttons, title bars), for a theme with its own (look.fonts.ui). Without it, sans. */
  ui?: Face;
}

/**
 * With no fonts given: on the web (react-native-web) NURVUS's own stacks, as @nurvus/ui's CSS has them; on a phone the
 * system face (SF Pro, Roboto: NURVUS's own fallback) and the system monospace.
 */
const SYSTEM_FONTS: NurvusFonts = Platform.OS === 'web'
  ? { sans: typeData.font.sans, mono: typeData.font.mono }
  : { mono: Platform.OS === 'ios' ? 'Menlo' : 'monospace' };
const FontsContext = createContext<NurvusFonts>(SYSTEM_FONTS);

/**
 * The family and weight to draw words of `weight` in. A face with one family per weight gives that weight's family
 * (or the nearest it has, as CSS picks: up to 500 the lighter first, above it the heavier) and no weight: Android would
 * thicken an already-bold family again.
 */
export function face(kind: keyof NurvusFonts, weight: TextStyle['fontWeight'], fonts: NurvusFonts = SYSTEM_FONTS): TextStyle {
  const f = fonts[kind] ?? (kind === 'ui' ? fonts.sans ?? SYSTEM_FONTS.sans : SYSTEM_FONTS[kind]);
  if (f === undefined) return { fontWeight: weight };
  if (typeof f === 'string') return { fontFamily: f, fontWeight: weight };
  const want = Number(weight ?? 400) || 400;
  const has = (Object.keys(f) as FontWeight[]).filter((w) => f[w]).sort((a, b) => Math.abs(Number(a) - want) - Math.abs(Number(b) - want) || (want <= 500 ? Number(a) - Number(b) : Number(b) - Number(a)));
  return has.length ? { fontFamily: f[has[0]] } : { fontWeight: weight };
}

/** The typefaces the nearest NurvusProvider sets. */
export function useNurvusFonts(): NurvusFonts {
  return useContext(FontsContext);
}

export interface NurvusProviderProps {
  /** Which NURVUS theme the parts inside draw in ('apollo-white', 'tokyo-neon', …). Apollo White if left out. */
  theme?: ThemeId;
  /**
   * The typefaces the app has loaded, for NURVUS's Inter and JetBrains Mono: `{ sans: 'Inter' }`, or one family per
   * weight. Without them a phone draws the system's (the web: NURVUS's own stacks). Only the ones given change.
   */
  fonts?: NurvusFonts;
  /** The app, or the part of it, to draw in that theme. */
  children?: React.ReactNode;
}

/**
 * Sets the NURVUS theme for every part inside it, as the web's `data-theme` does. An app that follows the phone's
 * light and dark picks the pair itself: `theme={ scheme === 'dark' ? 'tokyo-neon' : 'apollo-white' }`.
 */
export function NurvusProvider({ theme = 'apollo-white', fonts, children }: NurvusProviderProps) {
  const value = themes[theme];
  if (!value) throw new Error(`@nurvus/native: no theme "${theme}". Themes: ${Object.keys(themes).join(', ')}.`);
  const outer = useContext(FontsContext);
  // On the web (react-native-web) a theme with its own fonts (look.fonts) draws in its stacks, as @nurvus/ui's CSS does;
  // a phone has only the faces the app loaded and gives here.
  const own = Platform.OS === 'web' ? value.look.fonts : undefined;
  const sans = fonts?.sans ?? own?.sans;
  const mono = fonts?.mono;
  const ui = fonts?.ui ?? own?.ui;
  const merged = React.useMemo(() => (sans === undefined && mono === undefined && ui === undefined ? outer : { ...outer, ...(sans !== undefined ? { sans } : null), ...(mono !== undefined ? { mono } : null), ...(ui !== undefined ? { ui } : null) }), [outer, sans, mono, ui]);
  return (
    <NurvusContext.Provider value={ value }>
      <FontsContext.Provider value={ merged }>{ children }</FontsContext.Provider>
    </NurvusContext.Provider>
  );
}

/** The theme the nearest NurvusProvider sets (Apollo White without one): for an app's own views in NURVUS's colours. */
export function useNurvusTheme(): NurvusTheme {
  return useContext(NurvusContext);
}

export type TypeRole = keyof typeof typeData.roles;

const rem = 16;
/** A CSS length from type.json in px: 1.375rem, 1.08 (× the size), -0.02em (× the size), 0. */
const px = (value: string, size: number): number => {
  const n = parseFloat(value);
  if (value.endsWith('rem')) return n * rem;
  if (value.endsWith('em')) return Math.round(n * size * 100) / 100;
  return n === 0 ? 0 : n * size;
};
/** clamp(1.875rem, 4vw, 2.75rem), as the browser works it out at this window width. */
const clamp = (value: string, width: number): number | null => {
  const m = /^clamp\(\s*([\d.]+)rem\s*,\s*([\d.]+)vw\s*,\s*([\d.]+)rem\s*\)$/.exec(value);
  if (!m) return null;
  const [min, vw, max] = [Number(m[1]) * rem, (Number(m[2]) * width) / 100, Number(m[3]) * rem];
  return Math.min(max, Math.max(min, vw));
};

/**
 * A type role as React Native styles: size, line height, tracking, weight and (eyebrow) capitals from NURVUS's
 * src/styles/type.json, in px. `width` is the window's, for display's clamp() (use useWindowDimensions()); `fonts` the app's (useNurvusFonts()).
 */
export function typeStyle(role: TypeRole, width: number, fonts?: NurvusFonts): TextStyle {
  const r: { size: string; line: string; weight: string; tracking: string; case?: string } = typeData.roles[role];
  const size = clamp(r.size, width) ?? px(r.size, rem);
  return {
    fontSize: size,
    lineHeight: Math.round(px(r.line, size) * 100) / 100,
    letterSpacing: px(r.tracking, size),
    ...face(role === 'mono' ? 'mono' : 'sans', r.weight as TextStyle['fontWeight'], fonts),
    // A role in capitals (eyebrow).
    ...(r.case ? { textTransform: r.case as TextStyle['textTransform'] } : null),
  };
}

/**
 * What a part passes to the words and icons inside it, as text inherits on the web: a Button's words colour and label
 * type (so a Text or an Icon in it takes them), and how a Badge in it turns over.
 */
export interface Inherited {
  color?: string;
  text?: TextStyle;
  badge?: 'on-primary' | 'on-ink';
}
export const InheritContext = createContext<Inherited>({});
