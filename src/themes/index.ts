// The NURVUS themes. Each one is a complete, standalone palette: every role
// token has a value, and no theme inherits from another. Add a theme by adding
// a JSON file here (see roles.json for what each token is for) and listing it
// below; tools/build-tokens.js turns them into [data-theme="<id>"] CSS.
import apolloWhite from './apollo-white.json';
import dopamine from './dopamine.json';
import paper from './paper.json';
import newsprint from './newsprint.json';
import tokyoNeon from './tokyo-neon.json';
import nether from './nether.json';
import netherNeon from './nether-neon.json';
import outworld from './outworld.json';
import arcane from './arcane.json';
import desktop95 from './desktop-95.json';
import rolesJson from './roles.json';
import lookJson from './look.json';

/** One of the 41 color roles every theme defines, e.g. 'bg', 'text', 'accent'. */
export type ThemeRole =
  | 'bg' | 'bg-alt' | 'bg-deep' | 'surface' | 'surface-hover' | 'row-hover' | 'row-pressed' | 'border' | 'border-strong'
  | 'text' | 'text-muted' | 'text-subtle' | 'accent' | 'accent-fill' | 'accent-soft' | 'on-accent'
  | 'success' | 'warning' | 'danger' | 'danger-fill' | 'on-danger' | 'info' | 'cursor' | 'selection'
  | 'syntax-keyword' | 'syntax-string' | 'syntax-function' | 'syntax-number' | 'syntax-comment'
  | 'syntax-tag' | 'syntax-attr'
  | 'chart-single' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-area'
  | 'progress-from' | 'progress-to' | 'progress-highlight-from' | 'progress-highlight-to';

/**
 * What a theme sets besides its colours (src/themes/look.json). Every part is optional: one left out looks as NURVUS
 * always has. tools/build-tokens.js writes it as --nv-* tokens; @nurvus/native reads it from its theme.
 */
export interface ThemeLook {
  /** Its own typefaces, as CSS font stacks: sans for every word, ui for what you press. Open fonts NURVUS ships. */
  fonts?: { sans?: string; ui?: string };
  /** Every corner times this: 1 as drawn, 0 square. Circles and pills stay round. */
  corners?: number;
  /** Raised and pressed edges: a face, the words on it, and two light and two dark edge colours. */
  bevel?: { face: string; faceHover?: string; ink: string; light: string; lightInner: string; dark: string; darkInner: string };
  /** Panels and dialogs as windows: the title row a bar, a gradient from `from` to `to`, its words in `text`. */
  titleBar?: { from: string; to?: string; text: string };
}

/** A theme, as in src/themes/<id>.json. */
export interface Theme {
  /** Used in data-theme and setTheme, e.g. 'tokyo-neon'. */
  id: string;
  /** Display name, e.g. 'Tokyo Neon'. */
  name: string;
  mode: 'light' | 'dark';
  /** 'demo' themes warn on a contrast failure; 'stable' ones fail the build. */
  status: 'demo' | 'stable';
  /** Position in menus (light themes first). */
  order: number;
  keywords: string;
  summary: string;
  description: string;
  bestFor: string;
  /** Which roles the theme's showcase card uses. */
  showcase: { label: string; title: string; tagline: string; swatches: string[] };
  /** Every role's color (hex). */
  colors: Record<ThemeRole, string>;
  /** What it sets besides colour: fonts, corners, bevel, title bars. None: NURVUS's own. */
  look?: ThemeLook;
}

/** What a role is for, and which roles it must contrast with. */
export interface ThemeRoleInfo {
  /** Which group the role belongs to, e.g. "Text". */
  group: string;
  /** What the role is for. */
  use: string;
  /** Contrast it must meet against other roles. */
  check?: { against: ThemeRole[]; min: number };
}

/** All themes, in display order (light first). */
export const themes: Theme[] = ([apolloWhite, dopamine, paper, newsprint, desktop95, tokyoNeon, nether, netherNeon, outworld, arcane] as Theme[])
  .sort((a, b) => a.order - b.order);

/** The theme a page gets with no data-theme attribute at all. */
export const DEFAULT_THEME = 'apollo-white';

/** What each role token is for, and the contrast it must meet. */
export const roles: Record<ThemeRole, ThemeRoleInfo> = rolesJson as Record<ThemeRole, ThemeRoleInfo>;

/** A part of a theme's look (look.json): its group, what it does, its keys, and what a theme without it gets. */
export interface ThemeLookInfo {
  group: string;
  use: string;
  keys?: Record<string, string>;
  default: string | number;
}

/** What each part of a theme's look does (src/themes/look.json). */
export const look: Record<keyof ThemeLook, ThemeLookInfo> = (({ about, ...parts }) => parts)(lookJson as Record<string, unknown>) as unknown as Record<keyof ThemeLook, ThemeLookInfo>;
