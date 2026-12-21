// The Bundle Size page's numbers (John, 18 Dec 2026: the analyzer's sunburst, "use the example I shared"). Measured
// 18 Dec 2026 on @nurvus/ui 0.1.0-alpha.86 from npm, built by Vite 8 for production with React left out, gzipped.
// Each total is a build's own: every part, and an app that imports OptionCard, ThemeSwatch and ImageFallback.
// Gzip can't be split by file, so each file's share is its minified size, scaled to its side's measured total.

/** What the three parts' app leaves out, in bytes: each part with its styles, and the code they share. */
const LEFT_OUT = [
  ['Menu', 3540], ['ImageViewer', 3140], ['Heatmap', 2847], ['LineChart', 2784], ['ColumnChart', 2637],
  ['DateField', 2504], ['Anchor', 2380], ['Select', 2024], ['Calendar', 1897], ['Button', 1840], ['Table', 1820],
  ['Timeline', 1375], ['Grid', 1231], ['NavToggle', 1141], ['BarList', 1009], ['TextField', 987], ['Sidebar', 963],
  ['Dropdown', 916], ['Sheet', 843], ['StatTile', 838], ['Layout', 636], ['Progress', 636], ['FullPageModal', 615],
  ['HistoryList', 608], ['ToastHost', 600], ['Tooltip', 580], ['Checkbox', 575], ['LinkButton', 518],
  ['Loader', 516], ['Callout', 501], ['UploadCard', 492], ['Skeleton', 444], ['SummaryRow', 436], ['Panel', 426],
  ['SegmentedControl', 414], ['Badge', 408], ['Stack', 368], ['PageHeader', 365], ['DropZone', 332], ['Text', 315],
  ['Avatar', 307], ['EmptyState', 299], ['Divider', 255], ['Island', 223], ['Tag', 200], ['Kbd', 188],
  ['Title', 173], ['SkeletonRow', 169], ['ButtonGroup', 135], ['Link', 133], ['Shared code', 1980],
];

/** The sunburst: what the app downloads (four branches), and what it leaves out (muted). Bytes. */
export const DOWNLOADS = [
  { name: 'The 3 parts you import', children: [{ name: 'OptionCard', value: 1090 }, { name: 'ThemeSwatch', value: 609 }, { name: 'ImageFallback', value: 477 }] },
  { name: 'Icon and its icons', children: [{ name: 'Icon', value: 291 }, { name: 'Every icon', value: 3325 }] },
  { name: 'Saved-theme restore', children: [{ name: "The 9 themes' colours", value: 4459 }, { name: 'The restore', value: 680 }] },
  { name: 'Core', children: [{ name: 'Core styles', value: 2386 }, { name: 'Shared code', value: 464 }] },
  { name: 'The 50 parts left out', muted: true, children: LEFT_OUT.map(([name, value]) => ({ name, value })) },
];

/** What NURVUS adds to an app, by what it imports (KB, gzipped; the same builds). */
export const BY_PARTS = [
  { label: 'Button', value: 14.2 },
  { label: 'Button and TextField', value: 15.4, tag: 'WordMe.sh' },
  { label: 'OptionCard, ThemeSwatch and ImageFallback', value: 13.5, tag: 'the sunburst' },
  { label: 'Those five together', value: 16.6 },
  { label: '10 parts', value: 23.7 },
  { label: '20 parts', value: 32.8 },
  { label: 'Every part (54)', value: 62.8 },
  { label: 'Before: the one file', value: 76.2 },
];

// Respawn in pieces (phase 2; John, 20 Dec 2026: NURVUS ships browser-ready pieces, for johnyagiz.dev, which has no
// build step). Measured 20 Dec 2026 on the build after 104482f: folders made by nurvus-vendor (no theme file), each
// file gzipped on its own, as a server sends them; Vite 8 and webpack 5 building an app that imports the four from
// '@nurvus/ui/respawn' (25.1 and 25.5 KB); respawn.js as built.
// The gate's probeRespawnPieces.js measures the same and holds them to a budget.
/** What a Respawn page downloads, by how it loads NURVUS (KB, gzipped). */
export const RESPAWN = [
  { key: 'umd', how: 'respawn.js, the one file', parts: 'Every part', size: 98.5, files: '1' },
  { key: 'vite', how: 'Vite or webpack 5', parts: 'Button, Tag, Progress, RadarChart', size: 25.1, files: '1 or 2', note: 'with the saved-theme restore' },
  { key: 'button', how: 'Pieces, no bundler', parts: 'Button', size: 14.4, files: '14' },
  { key: 'four', how: 'Pieces, no bundler', parts: 'Button, Tag, Progress, RadarChart', size: 23.7, files: '22' },
  { key: 'site', how: 'Pieces, no bundler', parts: 'johnyagiz.dev\'s seven: those, Panel, Link and Icon', size: 24.6, files: '24' },
  { key: 'all', how: 'Pieces, no bundler', parts: 'Every part', size: 108.1, files: '113' },
];
/** What --theme-api adds to the pieces: setTheme and the rest, and the saved-theme restore (theme.js, the nine themes' colours). */
export const THEME_API_KB = 10.3;

// For the drawing under Respawn (RespawnWays.jsx, 21 Dec 2026). webpack 5's own size for the 'vite' row, from the same
// measurement (the table gives Vite's for both). The pieces joined once: the four parts' folder from nurvus-vendor,
// its nurvus.js joined into one file by esbuild 0.28.2 (npx esbuild js/nurvus/nurvus.js --bundle --minify --format=esm
// --outfile=js/nurvus.min.js), that file and nurvus.css gzipped each on its own (13.7 + 6.6 KB), no theme file. On the
// same build as the 'four' row (its folder measured 23.7 KB again); it drew the four parts exactly as the pieces do in
// all nine themes, with no console errors. The gate doesn't measure this one.
/** webpack 5 building the 'vite' row's app (KB, gzipped; its CSS is inside the script). */
export const RESPAWN_WEBPACK_KB = 25.5;
/** The 'four' row's pieces, joined into one script by esbuild after nurvus-vendor (KB, gzipped). */
export const RESPAWN_JOINED = { key: 'joined', how: 'Pieces, joined once by esbuild', parts: 'Button, Tag, Progress, RadarChart', size: 20.4, files: '2' };
