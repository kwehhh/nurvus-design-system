# NURVUS Design System (NDS)

The React component library of the NURVUS Design System, published as **`@nurvus/ui`**.

The NURVUS System (/ˈnərvəs ˌsistəm/) is the network of highly complex interconnected CaaS (Component as a service) for your application design.

### Installation

```bash
npm install @nurvus/ui@alpha
```

Or pin the range in `package.json`:

```json
"dependencies": {
  "@nurvus/ui": "^0.1.0-alpha.1"
}
```

> Every version publishes under the `alpha` dist-tag, and until a stable 1.0 `latest` follows it, so `npm install @nurvus/ui` and `@nurvus/ui@alpha` give the same newest build.

> **Publishing is automatic.** Every push to `main` that changes the package (`src/`, `tools/`, build config) publishes `0.1.0-alpha.<build number>` from GitHub Actions (`.github/workflows/publish.yml`, npm Trusted Publishing: no token, no 2FA code). Pick up the newest with `npm update @nurvus/ui`. The `version` in this repo's `package.json` stays `0.1.0-alpha.1` on purpose: CI writes the real number into the copy it publishes, so what you install from npm always carries its true number.

### Dependencies
- React 16.8+, 17, 18 or 19, and the same React DOM (peer dependencies). Tested on 16.14, 18.3 and 19.3.
- One runtime dependency: `classnames`.
- TypeScript types are included (`import type { TagProps } from '@nurvus/ui'`).

### Usage
Use the following example after installation:
```jsx static
import { createRoot } from 'react-dom/client';
import { Button } from '@nurvus/ui';

function App() {
  return <Button type="primary">Hello, world!</Button>;
}

createRoot(document.getElementById('root')).render(<App />);
// React 16.8 or 17: ReactDOM.render(<App />, document.getElementById('root'));
```

### Themes
Nine themes ship with the package, each a complete palette of the same 34 role tokens (`--nv-bg`, `--nv-text`, `--nv-accent`, `--nv-syntax-keyword`…): **Apollo White**, **Dopamine**, **Paper** and **Newsprint** (light), **Tokyo Neon**, **Nether**, **Nether Neon**, **Outworld** and **Arcane** (dark). All are `demo` status while the colors mature.

No setup: import any component and the page is Apollo White, the only theme in the core CSS. **Every other theme is its own small file (about 1 KB) that an app loads only if it offers it:**

```js static
import '@nurvus/ui/themes/tokyo-neon.css';   // one theme
import '@nurvus/ui/themes/all.css';          // or every theme, for a full theme menu
```

A visitor's saved choice comes back by itself when the package loads. For another default, put it on the page: `<html data-theme="tokyo-neon">`. `setTheme` warns in the console when a theme's file isn't loaded, and names the file.

```js static
import { setTheme, themes } from '@nurvus/ui';

setTheme('tokyo-neon');    // switch, and remember it (localStorage "nurvus.theme")
setTheme('system');        // follow the device: Apollo White in Light Mode, Tokyo Neon in Dark Mode
themes.map((t) => t.name); // every theme, for a picker
```

Step by step (default, theme menu, no flash on reload, nesting, your own CSS): **Applying a theme** on the docs site (https://design.nurvus.ai/#/Themes/Applying%20a%20theme).

Themes nest (`<nav data-theme="tokyo-neon">` inside a light page), and your own CSS should use the role tokens, never raw hex. Theme files live in `src/themes/*.json`; `npm run build:tokens` turns them into CSS and checks every theme's WCAG contrast (a failing `stable` theme fails the build). Each theme has its own page on the docs site.

### Without React
- **Respawn, or plain DOM:** `import { Button, setTheme } from '@nurvus/ui/respawn'`: the same components as plain DOM elements, styles included. Or `<script src="…/dist/respawn.js">` (`window.nurvusRespawn`).
- **Just the CSS:** link `@nurvus/ui/nurvus.css` (core + Apollo White + every component's styles) and the theme files you want; `@nurvus/ui/theme` (`dist/theme.js`) is the theme API alone.
- **Colors as data** (React Native, native apps, design tools): `@nurvus/ui/themes/<id>.json`, the same files the CSS is built from, plus `roles.json` (what each color is for).
- Guide: **Without React (Respawn)** on the docs site.

### Renamed in 0.1.0-alpha.14
- **`Menu`** is site navigation now (sections of links that open and close, with arrow keys): it was `NavList` in alpha.13.
- **`Tree`** is the nested, selectable list that `Menu` used to be (a layers panel), now with keyboard support. `Menu` given the old props (`items`, `activePath`) still draws a `Tree` and warns once, so old code keeps working until you rename it.
- New: **`Select`**, pick one value from a list (the WAI-ARIA select-only combobox).

### New in 0.1.0-alpha.15
- **`Icon`**: icons drawn for NURVUS on a 24-unit grid, in the text color, **1em by default** so an icon is as big as the text it sits in (`<Icon name="search" />`; `label` for an icon that stands alone). Names are typed (`IconName`); `ICONS` / `ICON_NAMES` list them. Same markup in `@nurvus/ui/respawn`.

### New, not yet released
- **`DownloadCard`**: its mark says which, in color too: the **arrow in the accent** on its soft wash while it comes down, a **check in the card's color on the success green** when it is done (John, 19 Dec 2026: "make the download icon a blue primary color"; "make the check green and more noticeable"). **`Progress`**: the bar **glides** to each new share in 0.3s on a quick-start curve, on the web and now on React Native ("so it 'fills' like water"); with less motion asked for, it steps.
- **`Button`** with **`href`** (a link drawn as a button) takes **Space** as a button does: no page scroll, the link opens on release (John, 19 Dec 2026: "Pressing space on sign on moves the browser down, it is not a button?").
- **`ImageViewer` `clickZoom`**: where a click on the photo zooms. `'double'` (the default, as before) goes to twice Fit; `'actual'` goes to the photo's real size (100%) where it was clicked, and a click at or over 100% goes back to Fit. A photo smaller than the window doubles either way. React and Respawn (John, 19 Dec 2026, of a click jumping to 100%: "I need to try it... show me both version to try").
- New theme roles **`--nv-row-hover`** and **`--nv-row-pressed`**: a **`Menu`** row under the pointer and pressed, each theme's own, so they show on the panel the rows sit on and a press looks like a press (John, 19 Dec 2026, of Dopamine's side menu: "The hover and pressed state are off"). Paper and Newsprint: the text at 6% and 12%; Dopamine: its peach and a deeper one; Outworld: its accent at 8% and 14%; the other themes keep their `surface-hover` (36 roles). In **`@nurvus/native`**'s Menu too.
- **`Dropdown`**: **4 all round**, the popup's 4 the only room above a first row, as at its sides and below (was 6; John, 19 Dec 2026: "set to 4 all round"). Under a heading the 2 stays.
- **`ImageViewer`**: **100% is the photo's real size**, one of its pixels to one of the screen's, as in imageslicer; **Fit** is the whole photo in the window, whatever percent that is (31% for a big photo), and is still where each photo opens, its button and 0 (John, 19 Dec 2026: "100% is the image 100% fit is fit to window container"). − and + step through imageslicer's 10, 25, 50, 100, 200, 400 and 800% of the photo's size; it zooms 10% to 800% of it, widened to take in Fit for a photo that fits beyond them. Before, every percent was of Fit.
- **`ImageViewer`**: the zoom is a **field to type a percent in** (click it and the number is selected; Enter sets it, 10% to 800%; Esc leaves it as it was; clicking in and out changes nothing, as in imageslicer) and a **zoom slider** between − and + (a tenth of a doubling a step, so 100% sits near the middle; hidden on a phone, where the field, − + and a pinch stay). React and Respawn (John, 19 Dec 2026: "click 200% and it is an input… just like image slicer" and "a slider to zoom in and out as well").
- **`ImageViewer`**: **`title`**, a name at the start of the bar for a viewer that is the whole page (Image Diff; John: "like the title.. on the top left") with **`subtitle`**, a muted line under it ("where did the image diff slogan go?"); and **`keys`**, rows of your own for the Keys panel (?), keys your page handles that are not buttons in the bar: Image Diff's 1 to 4 and [ ] (John, 19 Dec 2026: "follow what fieldrun did").
- **`Slider`**: **`labelPlacement="beside"`**, the label on the track's line and the value after it, for a toolbar with no height to spare; above stays the default (John, 19 Dec 2026: "support both, but default is on top of slider").
- New: **`Slider`**, one value from a range by moving a thumb along a track (React and Respawn; for Image Diff's divider and fade, John, 19 Dec 2026: "OK go AHEAD!"). A real `<input type="range">`, drawn: arrows a step, Page Up and Page Down ten, Home and End the ends; the whole row takes a press, 44 to a finger on a touch screen. `label` (or `hideLabel`, its aria-label), `value` / `defaultValue`, `min`, `max`, `step`, `onChange(value, event)`, `showValue` and `format` (the words shown are the words read), `disabled`, `size` small (32, the default) or medium (40), a Button's heights. The thumb and the fill accent-fill, the track border-strong with a tenth of the text: 3:1 on the page and a Panel in every theme. Sizes in `@nurvus/ui/metrics/slider.json`.
- **`ImageViewer`** zooms a stack of pictures: its **children** are layers over the photo, drawn in its own pixels, so they zoom (10% to 800%) and move with it, an `<img>`, `<canvas>` or `<svg>` filling the photo's box; `--nurvus-image-viewer-scale` keeps a line 2 screen px at any zoom. **`controls`**: your own controls in a row of the bar (a SegmentedControl, a Slider), whose keys are theirs. Docs: Two Images, One Zoom (Split and Fade). React and Respawn; every other prop as it was.
- Docs: **Foundations › Corners**, rounded corners in one place: the scale (square, 2, 4, 8, 12, round), corners that grow 2 a step on small parts and stay calm on wide ones, nested corners (the inner one is the outer one less the gap: a Dropdown's 10 holds its rows' 6, 4 in) and what happens when the gap is as big as the corner (a large TextField's button keeps 4, not 0), every part's corners measured live, and the two articles it comes from (John, 19 Dec 2026). The MCP's guide is `corners`.
- New: **only what you import is downloaded.** The package now also ships as ES modules, one file per part with its own styles (`dist/esm/`), so Vite and webpack 5 keep only the components an app imports (esbuild trims the script but keeps every part's styles; Rollup and Parcel are not tested yet). An app using OptionCard, ThemeSwatch and ImageFallback adds 15.7 KB gzipped instead of 76.7 KB, drawn pixel for pixel the same. Nothing to change: same `import { … } from '@nurvus/ui'`. Node, test runners, `require` and `<script>` keep the one file (`dist/index.js`). Docs: Get Started › Only What You Import (John, 17 Dec 2026).
- New: **`SunburstChart`**, a whole and its parts in rings, the bundle analyzers' sunburst (React and Respawn; John, 18 Dec 2026: "use the example I shared"): the inner ring's branches in the theme's chart colours and their outer rings a lighter tint (John, from the looks on localhost: "C is best"), a `muted` branch plain light grey, the middle naming what is pointed at or focused, a legend, a table, one tab stop with ← → Home End.
- Docs: **no flicker on a reload or a page change.** Reloading partway down a page drew one frame at its top before the browser scrolled back (and Safari never scrolled back); moving to another page from far down drew it mid-way for a frame or two (John, 18 Dec 2026). The code examples are now made before a page is first drawn (they used to grow it a frame later), a new page starts at its top before it is drawn, and a reload is put back where it was before it is drawn, kept in the tab's own history entry (nothing is stored; `docs/src/scrollKeep.js`).
- New theme role **`--nv-chart-single`**, the one colour of a chart with one series: **`BarList`**'s bars, **`ColumnChart`**'s columns, **`LineChart`**'s line and a **`Table`** column's bar (34 roles now). Every theme keeps the colour it had (its accent with 12% of the page in it) but **Tokyo Neon**, which takes a deeper violet, #6E6DF8; and **`BarList`**'s bars are 10 thick, not 8 (John, 18 Dec 2026: "bar colors were deeper use them").
- **Tokyo Neon** takes Tokyo Night's green **#36DA57**, yellow **#FFC500** and chart colours (**#6E6DF8** violet, **#D9832F** orange, **#3BA98F** teal; through the data-viz checks on its page and card), and keeps its page, cards, lines, text, name and taglines (John, 18 Dec 2026: "Mixed is the best", "text colors on Now (live) are slightly brighter.. they look better"). The theme check now holds the filled violet to 3:1 on a card as well as on the page.
- Docs: **Get Started regrouped**: React and Respawn first, then **Compatibility** (was Supported Libraries: frameworks, browsers, bundlers, server rendering) and **Bundle Size** (was Only What You Import: NURVUS à la carte, with a sunburst of what a 3-part app downloads, measured, and the size by what you import). The old addresses still open them; the MCP's guides are `compatibility` and `bundle-size`.
- New: **`setTheme('system')`** follows the device: Apollo White in Light Mode, Tokyo Neon in Dark Mode, switching when the device does, until another theme is picked. Saved as `system`, so the next visit follows the device too. `{ light, dark }` names another pair; `initTheme('system')` follows the device until the visitor picks; `followsSystem()` says whether it is on (to tick "System" in a menu); `SYSTEM_THEMES` is the default pair. React, `@nurvus/ui/respawn` and `theme.js`. The docs site has followed the device since 16 Dec; now an app can too.
- New themes, from WordMe.sh: **Paper** (a warm off-white page, white cards, soft ink greys and one blue) and **Newsprint** (a cool near-white page, white cards, black ink and a yellow highlighter), both light and `demo`, with `@nurvus/ui/themes/paper.css` and `newsprint.css` (John, 17 Dec 2026: "Let's add them to NURVUS .. so any app can use these moving forward"). Compared with WordMe.sh's first files, both greys are darker, Paper's blue a hair darker (#1F5CD8) and Newsprint's accent charcoal (#3B3B3B; its buttons and text stay #111111), so every NURVUS contrast check passes (78 each) and so do the components' measured ones. They sit with the light themes, after Dopamine, so the dark themes move down the menus by two.
- New, from WordMe.sh: **`ThemeSwatch`**, a theme drawn small in its own colors (its page, a card on it, a dot of its accent), so a theme can be told apart before it is picked; several themes draw a fan ("Surprise me"); `size` small, medium or large (32 × 24, 40 × 32, 64 × 48); hidden beside a name, or `label` to name it. React and Respawn. **`OptionCard`'s `media`**: a small picture before the words (a ThemeSwatch, an Avatar). And **Patterns › Choose a Theme**: OptionCards with a swatch each, "Surprise me" first, and a line under them saying what happens (John, 17 Dec 2026, of WordMe.sh's account panel: "this is very help.. can you add this pattern to NURVUS... also if it needs new components please create them").
- New, from WordMe.sh: **`ImageFallback`**, a picture's stand-in when it can't be shown: diagonal stripes, a picture with a slash through it (the new **`image-off`** icon) and what happened in words, all in the text color so it reads on any card or tint; it fills the box the picture would have filled; `size` small, medium or large; `iconOnly` for a thumbnail; read as an image named by its words. React and Respawn (John, 17 Dec 2026, of WordMe.sh's "Image not available": "same goes with this view").
- **`ImageViewer`** shows **`ImageFallback`** for a photo that can't be loaded: in its place, named "*its alt*: not available", with the zoom put away; its thumbnail and its All Photos tile show the stand-in too; closing forgets the failures, so the next open tries again. React and Respawn (John, 17 Dec 2026: "YES").
- New, from FieldRun: **`Heatmap`**, months of days as small squares shaded by how many things fall on each, GitHub's contribution graph a month at a time (React and Respawn; John, 15 Dec 2026: "reminds me on GITHUB and it was really helpful"). Calendar's `marks` (`count`, `tone: 'danger'` for a red ring where one is overdue, `label`), `month` and `months` (three by default, side by side, smaller on a phone), `steps` (none, 1, 2, 3–4, 5 or more by default), `today` ringed, `value` / `onChange` (a dot), `legend` in the page's words, `total` after each month's name. One hue, the accent: every shade 3:1 against the page and a Panel in every theme; each day's count in words (its name, and a tooltip). Each month a grid, one tab stop, Calendar's keys.
- New: **`ColumnChart`**, a column for each key as tall as its value (React and Respawn; John, 17 Dec 2026: "can you create that as a component on NURVUS as well"). `data` (`key`: a day as `YYYY-MM-DD` or any name, `value` 0 or more), `label`, `valueLabel` (the number in words), `keyLabel` (axis / short / full), `keyName` and `valueName` (the table's heads), `height`, `table` (every number under the chart, behind "Show as a table"), `emptyLabel`, `locale`. One series: the accent with 12% of the page in it (the chart colour check passes in every theme but Newsprint, black and white by design; 4.2:1 or more against a Panel), no legend; columns at most 24 wide, 4 round on top, 2 apart; whole-number hairlines; a few labels under the columns. Each column is a list item that says its key and value; one tab stop, ← → Home End; a tooltip that never holds a number the table hasn't.
- New: **`BarList`**, bars in a list, each as long as its value with its number at the tip, the largest first (React and Respawn; John, 17 Dec 2026: "yes to all"). `data` (`label`, `value`, and if you like `href` for the name and `tag` after it), `label`, `format` (the number at the tip), `valueLabel` (in words, for a screen reader), `max` (100 for shares), `sort` (`'value'`, the default, or `'none'`), `limit` (the first few and a "Show all" button), `emptyLabel`, `locale`. No tooltip and no table: every number is written beside its bar. One colour, ColumnChart's.
- New: **`StatTile`**, one number and what it is, in a tile, with ▲ or ▼ and the change against the period before (`previous`, `compare`, `upIs`), and a `hero` size (17 Dec 2026, John: "YES do all this"). React and Respawn; under Visualizations.
- New: **`LineChart`**, a line through one value for each key, smoothed (monotone: no overshoot), with a faint area under it and ColumnChart's scale, words, keys, tooltip and table (17 Dec 2026). React and Respawn; under Visualizations. ColumnChart's pointer code takes a class and a mark now (`columnChartPointer(root, { cls, mark })`), for it.
- Fix: **`ColumnChart`** and **`LineChart`** keep their top number inside their own box (half a line of padding above the plot): it used to stand half above the chart and run into the text over it (found by a trial that put several charts on one page, 17 Dec 2026).
- New, from a trial that built a whole page from NURVUS parts (17 Dec 2026, John: "add all of these"): **`PageHeader`** (eyebrow, the page's h1 in display type, a description, actions, anything under it) and **`SegmentedControl`** (one choice from a few in a track, the chosen one raised and `aria-pressed`). React and Respawn.
- New: **`LineChart`** `series`, two to four lines on one scale in four new theme roles, **`--nv-chart-1`** to **`--nv-chart-4`** (33 roles now; chosen for every theme with the data-viz checks: 3:1 on the page and a card, apart for full colour vision and the two common colour blindnesses; Theme Studio makes them too), with a legend and each line's name at its end, every value in each point's words and the table.
- New: **`Table`** rows that open (a row's `children`, behind a button with `aria-expanded`), a column's `bar` (its row's share of the largest, under the cell), `limit` with "Show all", and `footer` rows (totals). **`Panel`** `subtitle`, `actions` and `titleLevel`; **`Grid`** columns as weights (`[2, 1]`, at breakpoints too); **`BarList`** a `badge` before the name.
- Docs: the charts have a section of their own, **Visualizations** (`#/Visualizations/ColumnChart`, `#/Visualizations/BarList`; John, 17 Dec 2026: "throw it under a Visualizations category… easier to follow"). Their first addresses under Components still open them. A component goes there with `@category Visualizations` in its docblock; @nurvus/mcp's `list_components` lists them under their own heading and links their new pages.
- **`Table`** sorts: a `sortable` column's header is a button (the whole cell): pressed, its column's order with an arrow down; again, turned round, an arrow up; a third time, the rows as given. `aria-sort` on the sorted column; `sortable` a compare function for an order of your own, `sortFirst: 'descending'`, `sort` / `onSortChange` to keep it yourself (John, 15 Dec 2026, of FieldRun: "make sure this table also has sort controls"). React and Respawn.
- **`Calendar`** `legend`: a key under the grid, in the page's words (`{ count: 'Due', danger: 'Overdue' }`; Today and Selected its own), each mark as the grid draws it, hidden from screen readers since each day says its marks. Red is for overdue only: something whose day has passed with nothing done on it yet (John, 15 Dec 2026, of FieldRun: "we need a legend .. red = overdue"). React and Respawn.
- **`Calendar`** draws the whole month wherever seven days of a finger's 44 fit, on a phone too (at least 309 wide, measured as it is laid out: `view="auto"`, the new default), and the focused day's week where they do not; `view="month"` and `view="week"` still draw that one at any width (John, 15 Dec 2026, of FieldRun: "on mobile.. do whole month instead of week"). React and Respawn.
- New, from FieldRun: **`Skeleton`**, where something will be while it loads (React and Respawn): a block the size of what comes (`kind`: a line of `title`, `body` or `caption` text, a `button`, a `picture`, a `face`), the accent at 10% over the page, moving. Three looks, all usable: `combined` (the default: a band of light every 3.2 s on a subtle 3 s pulse), `sheen` and `pulse`; still with reduced motion, hidden from screen readers. With it, **Patterns > Loading**: the skeleton at once, kept at least 400 ms, then the page fading in over 300 ms.
- **`ImageViewer`**: `aside`, a panel at the right beside the photo about the one shown (its details, its tags; 20rem on a window of 60rem or more, not drawn under it); and `grid`, All Photos in the bar, every photo at once as tiles, a click opens one and Esc goes back (from FieldRun). React and Respawn.
- New, from FieldRun: **`DropZone`**, somewhere on a page that takes files dragged from the computer (React and Respawn). Nothing of its own until files are over it, then a dashed outline in the accent says what a drop does ("Drop to add to Front door"); `accept` as a file input writes it, and what it turns away goes to `onRefuse` to be said in words. A drag of text or a link is left alone. Always beside a button that opens the file picker.
- New: **`Timeline`**, dated entries along a line, in two forms. A feed, newest first (a changelog, release notes, a project's activity): each entry is when, muted ("2 days ago", the exact date in a `<time>`'s title and `datetime`; words that are not a date shown as they are) over what, a link when it has `href`, and `moreHref` / `moreLabel` for "View changelog →" at the end. A thread (`variant="thread"`), oldest first, like a conversation: each day named once (a Divider), `author` and the time ("1:03 PM") on one line, what was said under it; `marked` gives the reader's own the accent dot, `event` a smaller one for a thing that happened. An ordered list; the line and the dots are drawn. Put it in a Panel for a card with a title. React and `@nurvus/ui/respawn`. Asked for from GitHub's "Latest from our changelog"; the thread from FieldRun's run page (John, 10 Dec 2026: "I want to support both versions... they are very similar but have different uses").
- New: **`LinkButton`**, an action that looks like a link (React and Respawn): the accent's words and no box in any state, darker toward the text and underlined when hovered and pressed (4.5:1 on the page and a card, checked in every theme at build), Link's 2px ring on keyboard focus, 24 tall (44 to the finger on a touch screen), `icon`, `loading` and `htmlType` as on a Button. For a small action that belongs to one thing: + New Template at the end of a field's label. From FieldRun.
- **`SummaryRow`**: a long value wraps at the right and the label keeps its words. Before, the value never gave way, so on a phone a long email pushed the label out of the row and ran past its Panel. A label longer than all but 6rem of the row still ends in "…". From imageslicer's NURVUS look (My Account on an iPhone).
- New: **`Callout`**, a message in the flow of the page (React and Respawn): `info`, `success`, `warning` or `danger`; the tone washes the box at 10% and leads with its icon, the words stay the text color (4.5:1 on each wash, and the icon 3:1, checked in every theme when the themes are built); an optional bold title, an action under the words, and `onDismiss` for a close button. Danger is announced at once (`role="alert"`), the rest politely. From imageslicer's NURVUS look.
- **`Button`**: `htmlType` sets the HTML type (`button`, `submit`, `reset`; left out, there is no `type` attribute, as before, so inside a form say which), and `href` (with `target`, `rel`) makes it a real link, an `<a>` that looks like the button. From imageslicer's NURVUS look.
- **108 icons** (10 new, for an image editor): `zoom-in`, `zoom-out`, `save`, `scissors`, `crop`, `move`, `flip-horizontal`, `flip-vertical`, `rotate-cw`, `rotate-ccw`.
- New: **`Sidebar`**, the column beside a page that slides away whole (this site's own, now a component). Docked on a desktop (240px, closes to 0 while its contents slide 24px left and fade, 250ms), a drawer with a backdrop below 761px; inert when shut, Esc closes the drawer, ⌘B with `shortcut`, focus back to its NavToggle. Its button and the logo go in the header above it, always in view.
- New, from FieldRun: **`Sheet`** (a panel that rises from the foot of the screen: a modal dialog, Esc and the page behind close it, focus back to its button), **`ToastHost`** and **`toast`** (`toast.success('Saved')` from anywhere; one at a time, 4 seconds, held while a pointer or focus is on it, said by screen readers), **`OptionCard`** (a radio button drawn as a card, for choices that read as sentences; compact tiles; `emphasis="outline"` for a choice inside a choice), **`DateField`** (the browser's own calendar in TextField's box; the whole field opens it), **`SummaryRow`** (one line of a dashboard: label, value, a way in), **`Divider`** (a rule between sections) and **`SkeletonRow`** (a pulsing accent hairline where a line will load; never a gray bar). React and `@nurvus/ui/respawn`.
- New, from FieldRun: **`UploadCard`** (what is uploading, on a card that floats over the page so nothing moves: picture, name, a small Progress bar, the share in words; screen readers hear it start, not every percent). React and `@nurvus/ui/respawn`.
- **98 icons** (26 new). Drawn: `chevron-up-down` (a column that sorts), `navigate`, `compass`, `circle`, `check-circle`, `add-circle`, `alert-circle`, `shield-check`, `chat`, `chat-filled`, `chats`, `phone`, `smartphone`, `radio`, `camera`, `video`, `briefcase`, `building`, `storefront`, `hammer`. And a **tab bar set** from Ionicons 7.2.2 (MIT, © Ionic; licence in `src/icons.ts`): `tab-today`, `tab-add`, `tab-briefcase`, `tab-chats`, `tab-settings`, `tab-compass`, scaled onto the grid unchanged and drawn at Ionicons' 1.5 line.
- **`ButtonGroup` corners follow the buttons**: the outer ends keep the radius of the buttons' own size (12px at M and up, 10 at S, 8 at mini) and only the corners where two buttons meet are square. They were 4px at every size.
- New: **`Badge`**, a count in a pill. After a label it is quiet (`<Button>In progress <Badge count={ 4 } /></Button>`; inside a primary Button it turns over); pinned to an icon it is filled and hides at 0 (`<Badge count={ 2 } label="2 unread messages"><Icon name="tab-chats" /></Badge>`). The ButtonGroup page shows a filter with counts.
- **`Button`**: `icon` puts an icon before the label, sized to the button (16, or 20 at large and up), 8 from it; an action that adds leads with `add`. Its content is now a row (inline-flex, 8 apart), so an icon, the label and a Badge line up. On a touch screen `medium` and `small` reach 44 tall to the finger through an invisible margin.
- New: **`TextField`** (label, hint, error, a leading icon, an action inside the end, Show and Hide on a password, several lines; 32 / 40 / 48 to match the button beside it), **`Checkbox`** (a real checkbox, drawn; the whole row is the target; indeterminate), **`Avatar`** (a photo, or the initials; `initialsOf`), **`EmptyState`** (what is missing, why, and the way out). All four came from FieldRun, the first app on NURVUS, and are in `@nurvus/ui/respawn` too.
- **`ICON_WEIGHTS` / `iconWeight(name)`**: an icon's own line weight (2, or 1.5 for the tab set). `Icon`'s `strokeWidth` defaults to it, in React, Respawn and `dist/icons.svg`.

- **`Sheet`**: **`footer`**, its buttons pinned at its foot under a hairline while the rest scrolls: the way out on the left, the action on the right, sharing the width (React, Respawn and `@nurvus/native`; from FieldRun's Edit Details, John, 19 Dec 2026: "YES C2 works").
- Docs: **Patterns › Actions** in the platforms' order, **the way out first, the action at the edge**: Cancel, then Save Changes; a confirm's Keep It, then the red go-ahead (John, 19 Dec 2026: "Cancel | Save everywhere"; from 8 Dec it was the action first). Stacked on a phone, the action is on top. With **What Phone Apps Do**: native apps put Cancel and Save in the top bar, the web on a phone pins a row at the foot, a stack is for a decision (Apple's and Material's guides, quoted).
- New, from FieldRun: **`DownloadCard`**, what is coming down, on a card that floats over the page: what it is of, a small Progress bar, "240.3 MB of 734.0 MB · 33%". It rises in; `done` fills it and says "Downloaded" for 1.5 seconds, then it fades away and calls `onGone` (John, 19 Dec 2026: "animate up and fade in, and fade out when complete, let it sit for about 1.5 seconds, then dismiss"). Reduced motion: it fades without moving. React, Respawn and `@nurvus/native`; its words, sizes and timing in `src/download.ts`.

### New in 0.1.0-alpha.20
- **`Tree` is folded into `Menu`**: the separate `Tree` component, its export and its page are gone. Its rows to pick from (one Tab stop, a picked row, `activePath`, `onClick(event, path)`, `itemRenderer`) are `Menu kind="tree"`, the same markup as before. `import { Tree }` becomes `<Menu kind="tree" … />` (React) or `Menu({ kind: 'tree', … })` (Respawn); the item type is `MenuTreeItem`. Tree's last version as its own component is in commit `fa52acb`.

### New in 0.1.0-alpha.19
- **`Menu` nested groups**: any navigation item can have its own `items`, as deep as you like. A group opens and closes like a section (its chevron between the guide line and the words, its title lined up with the items around it, its own guide line); with an `href` its title is a link too. → opens a group, ← closes it or goes up; the current page opens every group it is in. Same markup in Respawn.
- **`Menu`: Space follows a link** as Enter does (the WAI-ARIA navigation tree), so every row answers both keys; a section title that is the current page is now `aria-current="page"` too.
- Quick start: `createRoot` (React 18 and 19; `ReactDOM.render` is gone in React 19).

### New in 0.1.0-alpha.18
- **`NavToggle`**: the button that shows and hides navigation. The hamburger (even or asymmetric lines; eight ways to turn into a close mark: slide, cross, squeeze, elastic, spin, arrow, chevron, collapse) or the sidebar icon (its pane fills while the sidebar shows; closed, it shrinks away and the divider slides left). Says what it will do and whether it is open.
- **`Tooltip`**: a short label for a control, on hover (after a short rest) and keyboard focus, with an optional shortcut as key caps. WCAG 1.4.13: Esc hides it, the pointer can move onto it, it stays while hovered or focused. Describes the control (`aria-describedby`).
- **`Kbd`**: key caps for shortcuts (`<kbd>` per key), sized in em. `modKey()` returns ⌘ on Apple devices and Ctrl elsewhere.
- **`Anchor`**: the list icon before its title, a dot at each end of the rail, the highlight over every section in view (the first is `aria-current`), and `fade`: a soft wash behind the row being read.
- **`align-left` icon** (72).

### New in 0.1.0-alpha.17
- **`Dropdown`**: a button that opens a menu of actions (the WAI-ARIA menu button: `aria-haspopup`, ↓ / ↑ / Enter / Space open it, Esc and choosing put focus back on the button, a click outside or Tab closes it).
- **`Anchor`**: "On this page". A rail beside the rows bends in and out with the nesting, and a highlight slides along it to the section in view (scroll-spy on the page or inside `scrollRoot`); picking a row scrolls there and moves focus. Drawn from the items alone (rows are 1.75rem), so it renders the same on the server.
- **`Menu` chevrons at the start** (as Material UI): › closed, ⌄ open, before the title, with a hairline guide down an open section and the current page's bar on it. `chevron="end"` keeps the old look. A menu of actions now carries its `id` (for `aria-controls`).
- **`contrast` icon** (71 icons): a ring with its right half filled, for theme switches.

### New in 0.1.0-alpha.16
- **Sizes are rem.** Type, spacing, radii and component sizes are in rem (hairlines and focus rings stay px), so everything grows when a reader sets bigger text in their browser. At the default (16px) nothing moves: the same pixels as before.
- **`Menu` is links, actions or a tree**, and screen readers hear each as what it is. Items with `href` make navigation (as before); items with `onSelect` make a menu of actions (`role="menu"`, one Tab stop, arrow keys, type to find); `kind="tree"` (or Tree's props) makes a tree. Up and Down move between items in all three. `Tree` is still there: the same as `<Menu kind="tree" />`. Menu with Tree's props no longer warns.
- **`Loader`**: the NURVUS mark with a light running round it (`role="status"`, a label for screen readers).
- **`Grid`** (equal columns, a count per breakpoint or as many as fit) and **`Stack`** (a column or a row with `gap`, the direction can change at a breakpoint), and **`BREAKPOINTS`** (sm 40em, md 48em, lg 64em, xl 80em).
- **`FullPageModal` is a modal dialog**: `role="dialog"`, `aria-modal`, named by its title; focus moves in when it opens and back when it closes; Tab stays inside; Esc calls the new `onClose`. Give it an `id` to label it by its title element.
- **`Progress`** is a `progressbar` with a name and value (`label`, `hideLabel`, `showValue`, `valueText`); with `showValue` its status is an icon and a word too. Its markup changed: the bar's track is now `.progress-track` inside `.progress`.
- **70 icons** (28 new: settings, user, bell, calendar, star, panel-left…) and **`dist/icons.svg`**, every icon as a `<symbol>` for pages without JavaScript: `<svg width="1em" height="1em"><use href="icons.svg#search"/></svg>`.
- `Select`'s list height is a CSS variable: `--nurvus-select-list-height` (default 360px).

### Docs
Every component and theme, with live examples you can edit and each component's props: **https://design.nurvus.ai/**

## Contribute
### Getting Started
Run/Dev
1. `npm install` to install
2. `npm run docs` (or `npm run styleguide`) to run the docs site with hot reload
3. Go to `http://localhost:6061/`

The docs site lives in `docs/` (Vite). Component pages come from each component's `<Name>.md` (examples in ```jsx blocks: imports work, every @nurvus/ui component is in scope, the last JSX renders) and its PropTypes + docblocks (the props table). Step by step, with the files: **Add a component** on the docs site (https://design.nurvus.ai/#/Contributing/Add%20a%20component).

Build
1. `npm run build` to generate components package to `./dist` (webpack 5; runs on current Node with no OpenSSL flag).
2. `npm run docs:build` to build the docs site to `./docs/dist/` (what design.nurvus.ai serves; CI deploys it on every push to `main`).
