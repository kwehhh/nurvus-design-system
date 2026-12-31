#!/usr/bin/env node
/**
 * @nurvus/native's copy and build. NURVUS's data and rules are the design system's own files, taken as they are, never
 * typed here (the plan: one source for the data and rules, a native drawing per part):
 *
 *   ../src/themes/<id>.json (every theme)      ->  src/shared/themes.ts   (id, name, mode and colour roles of each, and
 *                                                 the colours worked out from them: ../tools/contrast.mjs derivedTokens;
 *                                                 and its look, what it sets besides colour: ../src/themes/look.json)
 *   ../src/styles/type.json                    ->  src/shared/type.json   (the type roles and font stacks)
 *   ../src/components/Button/metrics.json      ->  src/shared/metrics.json (Button's sizes)
 *   ../src/components/TextField/metrics.json   ->  src/shared/textFieldMetrics.json (TextField's box and its button)
 *   ../src/components/Menu/metrics.json        ->  src/shared/menuMetrics.json (Menu's rows: small, medium, touch)
 *   ../src/components/Modal/metrics.json       ->  src/shared/modalMetrics.json (Modal's widths, padding, edge, corners)
 *   ../src/components/Sheet/metrics.json       ->  src/shared/sheetMetrics.json (Sheet's room, head, footer and its Close)
 *   ../src/components/Tag/metrics.json         ->  src/shared/tagMetrics.json (Tag's two looks, default and code, and its corners)
 *   ../src/components/LanguageSwitcher/metrics.json -> src/shared/languageSwitcherMetrics.json (LanguageSwitcher's names, dots, bar, reach)
 *   ../src/components/Switch/metrics.json      ->  src/shared/switchMetrics.json (the web Switch's track, thumb and row)
 *   ../src/components/Checkbox/metrics.json    ->  src/shared/checkboxMetrics.json (Checkbox's box and tick by size, its line, gap and row)
 *   ../src/components/Slider/metrics.json      ->  src/shared/sliderMetrics.json (Slider's row, track, thumb, halo and marks)
 *   ../src/components/Panel/metrics.json       ->  src/shared/panelMetrics.json (Panel's title and the room under it)
 *   ../src/components/Divider/metrics.json     ->  src/shared/dividerMetrics.json (Divider's label, icon, dashes, inset and fold)
 *   ../src/iconSize.ts                         ->  src/shared/iconSize.ts  (an Icon beside words: as tall as a capital)
 *   ../src/styles/motion.json                  ->  src/shared/motion.json  (how parts move: the Modal's opening and closing)
 *   ../tools/vars.json (its --shadow---*)      ->  src/shared/shadows.json (the shadows, as CSS: React Native's boxShadow)
 *   ../src/components/Button/iconAlone.ts      ->  src/shared/iconAlone.ts (an icon alone is square)
 *   ../src/components/Button/iconLook.ts       ->  src/shared/iconLook.ts  (a leading icon's size and line)
 *   ../src/components/Badge/badgeText.ts       ->  src/shared/badgeText.ts (the count, or "99+")
 *   ../src/components/Avatar/initials.ts       ->  src/shared/initials.ts  (a name's initials: first and last word)
 *   ../src/components/Callout/tones.ts         ->  src/shared/calloutTones.ts (Callout: each tone's icon; its import of
 *                                                 the icons' names pointed at src/shared/icons.ts, the one change)
 *   ../src/progress.ts                         ->  src/shared/progress.ts  (Progress: status words and icons, 0 to 100)
 *   ../src/slider.ts                           ->  src/shared/slider.ts    (Slider: its range, steps, Page Up and Down, marks, words)
 *   ../src/radarChart.ts                       ->  src/shared/radarChart.ts (RadarChart: its axes, rings, labels' places, sizes)
 *   ../src/select.ts                           ->  src/shared/select.ts    (Select: the options' order under their groups, the one it opens on)
 *   ../src/colorSwatch.ts                      ->  src/shared/colorSwatch.ts (ColorSwatch: the arrow keys' moves, the tick's ink, its sizes)
 *   ../src/components/CardStrip/metrics.json   ->  src/shared/cardStripMetrics.json (CardStrip's card, gap, padding, lines and ring room)
 *   ../src/pickList.ts                         ->  src/shared/pickList.ts (a list to pick several from: its numbers, its rows' order, its 50 rows)
 *   ../src/cardStrip.ts                        ->  src/shared/cardStrip.ts (CardStrip: its sizes, the keys' moves, the room at its sides)
 *   ../src/components/NodeMap/metrics.json     ->  src/shared/nodeMapMetrics.json (NodeMap's sizes, layout, titles, zoom and motion numbers)
 *   ../src/nodeMap.ts                          ->  src/shared/nodeMap.ts (NodeMap: the layout, the drift and the pointer's push, Fit, the zoom, which
 *                                                 node a press or a key means, which titles are drawn. The rules only: no native NodeMap draws them yet)
 *   ../src/components/Calendar/month.ts        ->  src/shared/month.ts     (DateField: a day as YYYY-MM-DD, its month's weeks,
 *                                                 the first day of the week, the names; DateField's calendar.ts's date math)
 *   ../src/components/TimeField/time.ts        ->  src/shared/time.ts     (TimeField: a time as HH:MM, the list of times every
 *                                                 step minutes, the reader's own clock)
 *   ../src/transfer.ts                         ->  src/shared/transfer.ts  (TransferCard: the one card's words, sizes, speed and 1.5 s hold, from motion.json)
 *   ../src/download.ts                         ->  src/shared/download.ts  (DownloadCard: its names for transfer.ts's rules)
 *   ../src/menuState.ts                        ->  src/shared/menuState.ts (Menu: its kind, the section ids, which start open)
 *   ../src/footer.ts                           ->  src/shared/footer.ts    (Modal's and Sheet's footer: when its buttons stack, the action on top)
 *   ../src/floatFit.ts                         ->  src/shared/floatFit.ts  (everything that floats, Tooltip, Select's list, Heatmap's bubble: its shift along a side
 *                                                 of the screen it would pass, its flip to the control's other side, its room, and each part's own numbers)
 *   ../src/anchorRail.ts                       ->  src/shared/anchorRail.ts (Anchor: the rail's path beside the rows, the short bar's dash, a row's sizes)
 *   ../src/timeline.ts                         ->  src/shared/timeline.ts  (Timeline: "2 days ago", a thread's days, the time of day)
 *   ../src/table.ts                            ->  src/shared/table.ts     (Table: its sort, the rows on show, rows that open, bars, "Show all")
 *   ../src/heatmapModel.ts                     ->  src/shared/heatmapModel.ts (Heatmap: its months, each day's shade and words, the keys; its import of
 *                                                 Calendar's month.ts pointed at src/shared/month.ts, the one change)
 *   ../src/toast.ts                            ->  src/shared/toast.ts     (ToastHost: the toasts, how long each stays, toast.success()…)
 *   ../src/icons.ts                            ->  src/shared/icons.ts     (every icon's shapes and line weight)
 *   ../src/spacing.ts                          ->  src/shared/spacing.ts   (Layout's 4px grid)
 *   ../src/phone.ts                            ->  src/shared/phone.ts     (a phone's spacing: 16 at the edges and in windows, 8 in cards, and where a phone starts)
 *   ../tools/contrast.mjs                      ->  src/shared/contrast.js  (the press, ghost and ink mixes)
 *
 *   node build.mjs copy     write src/shared/ from NURVUS
 *   node build.mjs check    change nothing; exit 1 when src/shared/ is behind NURVUS (the gate runs it)
 *   node build.mjs build    copy, then compile src/ to dist/ (CommonJS for Metro and Jest, and the types)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { derivedTokens } from '../tools/contrast.mjs';
import { bevelShadows } from '../tools/look.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const shared = path.join(here, 'src/shared');
const mode = process.argv[2] ?? 'build';
if (!['copy', 'check', 'build'].includes(mode)) {
  console.error('node build.mjs copy | check | build');
  process.exit(2);
}

const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const header = (from) => `// COPIED by native/build.mjs from NURVUS's ${from}, as it is. Do not edit: change ${from}, then \`npm run copy\` in native/.\n`;
/** A file whose imports reach NURVUS's src/ from its own folder: the same, its imports pointed at src/shared/'s copies. */
const pointed = (from, imports) => {
  let text = read(from);
  for (const [was, now] of Object.entries(imports)) {
    if (!text.includes(`'${was}'`)) throw new Error(`${from} no longer imports '${was}'`);
    text = text.split(`'${was}'`).join(`'${now}'`);
  }
  return `// COPIED by native/build.mjs from NURVUS's ${from}, as it is but its imports (${Object.keys(imports).join(', ')} -> ${Object.values(imports).join(', ')}).
// Do not edit: change ${from}, then \`npm run copy\` in native/.
${text}`;
};

/** The shadows (--shadow---xs … --shadow---3-xl in tools/vars.json), by size: CSS box-shadows, as React Native's boxShadow takes them. */
const shadowsFile = () => {
  const vars = JSON.parse(read('tools/vars.json'));
  const shadows = Object.fromEntries(Object.entries(vars).filter(([k]) => k.startsWith('--shadow---')).map(([k, v]) => [k.slice('--shadow---'.length), v]));
  if (!shadows.xl) throw new Error('tools/vars.json has no --shadow---xl');
  return `${JSON.stringify(shadows, null, 2)}\n`;
};

/** Every theme, in NURVUS's order: what NurvusProvider offers. */
const themesFile = () => {
  const dir = path.join(root, 'src/themes');
  const themes = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json') && f !== 'roles.json' && f !== 'look.json')
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => a.order - b.order);
  const roles = Object.keys(JSON.parse(read('src/themes/roles.json')));
  for (const t of themes) {
    const missing = roles.filter((r) => !(r in t.colors));
    if (missing.length) throw new Error(`NURVUS theme ${t.id} has no ${missing.join(', ')}`);
  }
  // The colours worked out from the roles, as the web's theme CSS writes them after the roles (raised among them).
  const derived = Object.keys(derivedTokens(themes[0].colors));
  const body = themes
    .map((t) => {
      const more = derivedTokens(t.colors);
      const lines = [...roles.map((r) => `      '${r}': '${t.colors[r]}',`), ...derived.map((d) => `      '${d}': '${more[d]}',`)];
      return `  '${t.id}': {\n    id: '${t.id}',\n    name: ${JSON.stringify(t.name)},\n    mode: '${t.mode}',\n    colors: {\n${lines.join('\n')}\n    },\n    look: ${JSON.stringify(t.look ?? {})},${t.look?.bevel ? `\n    bevelShadows: ${JSON.stringify(bevelShadows(t.look.bevel))},` : ''}\n  },`;
    })
    .join('\n');
  return `// GENERATED by native/build.mjs from NURVUS's src/themes/*.json (every theme, in its order) and roles.json.
// Do not edit: change a theme there, then \`npm run copy\` in native/.

/** A colour role every NURVUS theme has (src/themes/roles.json). */
export type ThemeRole =
${roles.map((r) => `  | '${r}'`).join('\n')};

/**
 * A colour every NURVUS theme gets, worked out from its roles, not picked (tools/contrast.mjs derivedTokens): the press
 * tokens, raised, the lighter of bg and surface (what is lifted off the page takes it: an outline Button), and shade,
 * the darker of the two (where a Panel that fades ends).
 */
export type ThemeDerived =
${derived.map((d) => `  | '${d}'`).join('\n')};

/**
 * What a theme sets besides its colours (NURVUS's src/themes/look.json): its fonts (CSS stacks: the web's; a phone app
 * passes the faces it loaded to NurvusProvider), its corners (times this, 1 as drawn, 0 square), its bevel's face and
 * edges, its title bars. Empty: NURVUS's own look.
 */
export interface ThemeLook {
  fonts?: { sans?: string; ui?: string };
  corners?: number;
  bevel?: { face: string; faceHover?: string; ink: string; light: string; lightInner: string; dark: string; darkInner: string };
  titleBar?: { from: string; to?: string; text: string };
}

export interface ThemeData {
  id: string;
  name: string;
  mode: 'light' | 'dark';
  colors: Record<ThemeRole | ThemeDerived, string>;
  look: ThemeLook;
  /**
   * A bevelled theme's edges as boxShadows, the web's own (../tools/look.mjs bevelShadows): raised, pressed, a sunk field,
   * the default button's ring. Inset boxShadows need React Native's new architecture (on by default since 0.76).
   */
  bevelShadows?: { raised: string; pressed: string; field: string; default: string };
}

export const THEMES = {
${body}
} satisfies Record<string, ThemeData>;

/** A NURVUS theme's id ('apollo-white', 'tokyo-neon', …). */
export type ThemeId = keyof typeof THEMES;
`;
};

const outputs = [
  { file: 'themes.ts', text: themesFile },
  { file: 'type.json', text: () => read('src/styles/type.json') },
  { file: 'metrics.json', text: () => read('src/components/Button/metrics.json') },
  { file: 'textFieldMetrics.json', text: () => read('src/components/TextField/metrics.json') },
  { file: 'menuMetrics.json', text: () => read('src/components/Menu/metrics.json') },
  { file: 'modalMetrics.json', text: () => read('src/components/Modal/metrics.json') },
  { file: 'sheetMetrics.json', text: () => read('src/components/Sheet/metrics.json') },
  { file: 'tagMetrics.json', text: () => read('src/components/Tag/metrics.json') },
  { file: 'languageSwitcherMetrics.json', text: () => read('src/components/LanguageSwitcher/metrics.json') },
  { file: 'sliderMetrics.json', text: () => read('src/components/Slider/metrics.json') },
  { file: 'switchMetrics.json', text: () => read('src/components/Switch/metrics.json') },
  { file: 'checkboxMetrics.json', text: () => read('src/components/Checkbox/metrics.json') },
  { file: 'panelMetrics.json', text: () => read('src/components/Panel/metrics.json') },
  { file: 'dividerMetrics.json', text: () => read('src/components/Divider/metrics.json') },
  { file: 'motion.json', text: () => read('src/styles/motion.json') },
  { file: 'shadows.json', text: shadowsFile },
  { file: 'iconAlone.ts', text: () => header('src/components/Button/iconAlone.ts') + read('src/components/Button/iconAlone.ts') },
  { file: 'iconLook.ts', text: () => header('src/components/Button/iconLook.ts') + read('src/components/Button/iconLook.ts') },
  { file: 'badgeText.ts', text: () => header('src/components/Badge/badgeText.ts') + read('src/components/Badge/badgeText.ts') },
  { file: 'initials.ts', text: () => header('src/components/Avatar/initials.ts') + read('src/components/Avatar/initials.ts') },
  { file: 'calloutTones.ts', text: () => pointed('src/components/Callout/tones.ts', { '../../icons': './icons' }) },
  { file: 'progress.ts', text: () => header('src/progress.ts') + read('src/progress.ts') },
  { file: 'slider.ts', text: () => header('src/slider.ts') + read('src/slider.ts') },
  { file: 'radarChart.ts', text: () => header('src/radarChart.ts') + read('src/radarChart.ts') },
  { file: 'select.ts', text: () => header('src/select.ts') + read('src/select.ts') },
  { file: 'colorSwatch.ts', text: () => header('src/colorSwatch.ts') + read('src/colorSwatch.ts') },
  { file: 'cardStripMetrics.json', text: () => read('src/components/CardStrip/metrics.json') },
  { file: 'pickList.ts', text: () => pointed('src/pickList.ts', { './components/Checkbox/metrics.json': './checkboxMetrics.json' }) },
  { file: 'cardStrip.ts', text: () => pointed('src/cardStrip.ts', { './components/CardStrip/metrics.json': './cardStripMetrics.json' }) },
  { file: 'nodeMapMetrics.json', text: () => read('src/components/NodeMap/metrics.json') },
  { file: 'nodeMap.ts', text: () => pointed('src/nodeMap.ts', { './components/NodeMap/metrics.json': './nodeMapMetrics.json' }) },
  { file: 'month.ts', text: () => header('src/components/Calendar/month.ts') + read('src/components/Calendar/month.ts') },
  { file: 'time.ts', text: () => header('src/components/TimeField/time.ts') + read('src/components/TimeField/time.ts') },
  { file: 'iconSize.ts', text: () => header('src/iconSize.ts') + read('src/iconSize.ts') },
  { file: 'transfer.ts', text: () => pointed('src/transfer.ts', { './styles/motion.json': './motion.json' }) },
  { file: 'download.ts', text: () => header('src/download.ts') + read('src/download.ts') },
  { file: 'menuState.ts', text: () => header('src/menuState.ts') + read('src/menuState.ts') },
  { file: 'footer.ts', text: () => header('src/footer.ts') + read('src/footer.ts') },
  { file: 'floatFit.ts', text: () => header('src/floatFit.ts') + read('src/floatFit.ts') },
  { file: 'anchorRail.ts', text: () => header('src/anchorRail.ts') + read('src/anchorRail.ts') },
  { file: 'timeline.ts', text: () => header('src/timeline.ts') + read('src/timeline.ts') },
  { file: 'table.ts', text: () => header('src/table.ts') + read('src/table.ts') },
  { file: 'heatmapModel.ts', text: () => pointed('src/heatmapModel.ts', { './components/Calendar/month': './month' }) },
  { file: 'toast.ts', text: () => pointed('src/toast.ts', { './styles/motion.json': './motion.json' }) },
  { file: 'cardGrid.ts', text: () => header('src/cardGrid.ts') + read('src/cardGrid.ts') },
  { file: 'phone.ts', text: () => header('src/phone.ts') + read('src/phone.ts') },
  { file: 'imageViewerMetrics.json', text: () => read('src/components/ImageViewer/metrics.json') },
  { file: 'imageViewer.ts', text: () => pointed('src/imageViewer.ts', { './components/ImageViewer/metrics.json': './imageViewerMetrics.json' }) },
  { file: 'icons.ts', text: () => header('src/icons.ts') + read('src/icons.ts') },
  { file: 'spacing.ts', text: () => header('src/spacing.ts') + read('src/spacing.ts') },
  { file: 'contrast.js', text: () => header('tools/contrast.mjs') + read('tools/contrast.mjs') },
].map((o) => ({ ...o, path: path.join(shared, o.file), text: o.text() }));

const stale = outputs.filter((o) => !fs.existsSync(o.path) || fs.readFileSync(o.path, 'utf8') !== o.text);

if (mode === 'check') {
  if (stale.length) {
    console.error(`@nurvus/native is behind NURVUS: ${stale.map((o) => `src/shared/${o.file}`).join(', ')}.\nA change to the themes, type, sizes, motion or icons reaches React Native this way: run "node native/build.mjs copy" from the repo root, and commit native/src/shared/ with it`);
    process.exit(1);
  }
  console.log(`@nurvus/native is up to date with NURVUS (${outputs.length} files in src/shared/).`);
  process.exit(0);
}

fs.mkdirSync(shared, { recursive: true });
stale.forEach((o) => fs.writeFileSync(o.path, o.text));
console.log(stale.length ? `Copied from NURVUS: ${stale.map((o) => o.file).join(', ')}.` : 'src/shared/ already up to date with NURVUS.');

if (mode === 'build') {
  fs.rmSync(path.join(here, 'dist'), { recursive: true, force: true });
  execFileSync(process.execPath, [path.join(here, 'node_modules/typescript/bin/tsc'), '-p', path.join(here, 'tsconfig.build.json')], { stdio: 'inherit' });
  console.log('Built dist/.');
}
