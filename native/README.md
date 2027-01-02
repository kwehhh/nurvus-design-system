# @nurvus/native

The NURVUS design system for React Native: iPhone, Android, and the web through react-native-web. The same parts as
[@nurvus/ui](https://www.npmjs.com/package/@nurvus/ui), with the same names, props, defaults, themes and sizes, drawn
with React Native's own views instead of HTML and CSS. Every component page on [design.nurvus.ai](https://design.nurvus.ai/)
shows each example in React Native too: pick **React Native** above its code.

So far: **Text, Button, Badge, Layout, Icon, Tag, Avatar, Progress, Checkbox, Panel, ImageFallback, ThemeSwatch, ThemeToggle, OptionCard, TextField, Sheet, DownloadCard, Modal, Menu, Link, Callout, SegmentedControl, Select, DateField, ToastHost, RadarChart (the first chart), Slider, Divider, Kbd, Skeleton, EmptyState, SummaryRow, NavToggle, ButtonGroup, PageHeader, Calendar, Anchor, Tooltip, Timeline, Table, Heatmap and CardStrip** (Menu: navigation and actions; its tree, `kind="tree"`, not yet), and two parts the web set does not have yet, **Switch and Collapse** (below). More parts follow the same way, one at a time.

## Add it

```bash
npm install @nurvus/native react-native-svg react-native-safe-area-context
```

It needs React 18 or newer, React Native 0.76 or newer (Expo SDK 52 or newer), react-native-svg 15 (for the icons and RadarChart) and react-native-safe-area-context 4 or newer (Sheet and Modal keep clear of the home bar; an Expo app has it, and Expo Router its SafeAreaProvider; without the provider, they take no insets).

```jsx
import { NurvusProvider, Button, Badge, Layout, Text } from '@nurvus/native';

export default function App() {
  return (
    <NurvusProvider theme="apollo-white">
      <Layout itemSpacing={ 12 }>
        <Text variant="title" role="heading">Field photos</Text>
        <Button onPress={ save }>Save</Button>
        <Button type="secondary">In progress <Badge count={ 4 } /></Button>
      </Layout>
    </NurvusProvider>
  );
}
```

## Themes

`NurvusProvider theme` takes any NURVUS theme: `apollo-white`, `tokyo-neon`, `arcane`, `dopamine`, `nether`,
`nether-neon`, `newsprint`, `outworld`, `paper`. To follow the phone's light and dark, pick the pair yourself:

```jsx
const scheme = useColorScheme();
<NurvusProvider theme={ scheme === 'dark' ? 'tokyo-neon' : 'apollo-white' }>
```

`useNurvusTheme()` gives your own views the theme's colours: `const { colors } = useNurvusTheme();` then
`colors.bg`, `colors.text`, `colors['accent-fill']` and every other role, the same as the web's `--nv-*` tokens.

## Type

NURVUS draws in Inter (and JetBrains Mono for `mono`). A phone has only its system fonts until the app loads others,
so without them the parts draw in the system's (SF Pro, Roboto). Load Inter, then tell NurvusProvider its name:

```jsx
// One family for every weight (a variable font):
<NurvusProvider fonts={ { sans: 'Inter' } }>

// Or one family per weight, as @expo-google-fonts names them:
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
<NurvusProvider fonts={ { sans: { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' } } }>
```

With one family per weight, each weight draws in its own family (or the nearest one loaded, as CSS picks).

## What is different from the web

The props are the web's, except where a phone has no such thing:

| On the web | In React Native |
| --- | --- |
| `onClick` | `onPress` |
| `<Text as="h2">` | `<Text role="heading">` (a phone has no elements, and its screen reader no heading levels) |
| `href`, `target`, `rel`, `htmlType` (Button) | none: open a link in `onPress` (`Linking.openURL`) |
| A `Link`'s `href` and `onClick` | the same `href`, opened with `Linking` after `onPress` (call `event.preventDefault()` there to go to a screen of the app yourself); `target` and `rel` none: a link out of the app opens the browser (`external` adds the mark, and on the web a new tab) |
| `className` | none: `style` takes React Native styles |
| words straight in a `Layout` | words in a `Text` (React Native draws words only inside one) |
| `style={ { whiteSpace: 'nowrap', textOverflow: 'ellipsis' } }` | `numberOfLines={ 1 }` on the Text |
| A Menu's links follow their `href` | the same `href`s: a press calls `onNavigate(href, event)`, and the app goes there (Expo Router: `router.push(href)`) |
| A Menu's keys (↑ ↓ Home End, → ← to open and close, a letter to jump) | none: a phone has no keys (a screen reader moves row by row); on the web Tab goes row by row |
| `Menu kind="tree"` (rows to pick, like layers) | not yet |
| A close button's X grows under the pointer (1.25, 0.24s) | the same in `Button` (an icon alone, the close icon): while it is pressed on a phone, and under the pointer or with the keyboard on it on the web; nothing moves with Reduce Motion (`src/shared/motion.json`, `close.grow`). The dismiss of a Callout, a toast and a TextField's clear do not grow yet |
| A RadarChart's list of points and its table, for a screen reader | one image named by `label`, with every point and its value after it; "Show as a table" opens the rows under it |
| A Slider's keys (← → ↑ ↓ a step, Page Up and Page Down ten, Home and End) and its `<input type="range">` | an adjustable: a screen reader's swipe up or down moves a step (VoiceOver, TalkBack); a press or a drag on the row moves the thumb; on the web the same keys; `onChange(value, event)`: the event a drag's or a swipe's |
| A `Select`'s keys (↓ ↑ Home End, typing to find an option, Enter, Esc) and its `id` | none: a phone has no keys, and its screen reader needs no ids; a press opens the list under the button, kept inside the screen by the web's own rules (above the button when there is no room below, moved in from a side it would pass to end 8 inside, cut to its side's room where it scrolls; an option too long for the screen goes onto a second line), a press picks, the back button or a press outside closes it; to a finger the button and each option reach 44 |
| A `DateField` opens NURVUS's month grid under it with a mouse (`calendar={ false }`: the browser's calendar), and the system's picker on a touch screen | NURVUS's month grid, always, in a `Sheet` (a phone has no browser calendar; `calendar` changes nothing); its days 44 to a finger; `onChange(day, event)`'s event is the press on the day |
| A `SummaryRow`'s `onClick`, and the hairline it draws by itself between two rows that touch | `onPress`; with `href` it is called first, then the link opens with `Linking` (call `event.preventDefault()` to go to a screen of the app yourself); `divided` draws the hairline above a row: give it to every row after the first (a phone's part can't see the row before it). Under a finger the row takes the fill the web shows under the pointer |
| A `Skeleton`'s kinds: `eyebrow`, `button-large`, `field` and `tag` beside the first six | the same ten, the same sizes: an eyebrow's 16 line (a block of 8), a large Button's 48, a large field's 48 at its 8 corners and its row's width, a Tag's 22 at its 6 |
| A `Skeleton`'s `width` and `size` as any CSS length | a number as on the web (`width`: a percent; `size`: px), or `'60%'`, `'160px'`, `'6rem'`; every block on the screen is lit by one band and breathes on one clock; with Reduce Motion it is the tint alone |
| A `Badge` is a box in a line (it stands where the line or the flex row puts it); its ring's colour is `ring`, or `--badge-ring` from a stylesheet | it takes its place from the row or column that holds it: at a row's middle, at a column's start (its own width, never stretched), at the middle of a column that centres; what it is pinned to stands exactly where it would with no badge; `ring` is the ring's colour (a phone has no stylesheet to set it from). An `alignSelf` in its `style` moves it in what holds it |
| A `Checkbox`'s `label` is any node inside a `<label>` | words (a string or a number) are set in the label's 14/20; any other node is drawn as it is, not inside a `Text` (a `View` in a `Text` does not draw on a phone), so it keeps its own type: give the Checkbox an `accessibilityLabel`. The row is as wide as its words; `style={ { alignSelf: 'stretch' } }` makes it its holder's width, and the node fills the room after the box |
| A part's state for a screen reader (`aria-checked`, `aria-expanded`, `aria-selected`, `aria-busy`, `aria-disabled`) | said both ways, `accessibilityState` and the same `aria-*` prop: react-native-web writes only `aria-*` into the page, so a state given as `accessibilityState` alone is never heard in a browser; a phone reads either |
| The accent focus ring, for the keyboard only (`:focus-visible`) | the same on the web: a part is ringed when the browser itself would ring it (the keyboard reached it), never after a press with a mouse; react-native-web says focused for any focus, so each part asks the browser as it draws. On a phone a focus is a keyboard's or a switch's, and is always ringed |
| A `Kbd`'s caps sized in em, by the words around it | by the type the part it sits in hands down (a Button's label), else body's 16: 12.8 letters in a 20.5 cap |
| A `NavToggle`'s `controls` (aria-controls) | on the web only (a phone's screen reader has no such tie); it says "Show navigation" / "Hide navigation" and expanded or collapsed; 32 to the eye, 44 to a finger; with Reduce Motion the shapes change at once |
| An `EmptyState`'s title as an `<h3>` (`level`) | a heading (`aria-level` on the web; a phone's screen reader has headings, not levels) |
| `ToastHost`'s `--toast-bottom` (over a tab bar) | `style={ { bottom: 80 } }`; put the one `ToastHost` last in the app's root view, so it shows over every screen |
| `ToastHost`'s `placement="top"` and `topOffset` (a bar is pinned at the foot) | the same two props: 16 under `topOffset`, or under the phone's top inset with none; it comes down from above (fades with Reduce Motion) |
| `ToastHost`: several toasts stacked, a pile from three | One card: the newest shows, and the one before it comes back when that one goes; each still stays its own time (3 seconds, longer words longer) |
| `ButtonGroup`: any prop goes on its `<div>` | the same on its View (`role="radiogroup"` and `aria-label` for a choice); only Buttons straight inside it are joined |
| A `PageHeader`'s title is the page's `<h1>` (`level`: h2, h3) | a heading to a phone's screen reader (levels are the web's) |
| A `Calendar`'s keys (the arrows by a day or a week, Page Up and Down by a month, Enter or Space) and its one tab stop | none on a phone: a screen reader goes day by day and hears today in the day's name; on the web the same keys and tab stop; `locale` left out is the phone's own |
| An `Anchor`'s dot and fill (`marker="dot"`, `progress`) move with the scrolling, part of the way between two rows | they go to the row of the section in view (`current`): a phone has no page to watch |
| An `Anchor` follows the page's scrolling itself, scrolls to the section picked and moves focus there (`offset`, `scrollRoot`, `updateHash`, `id`) | the app's part: it says which section is in view (`current`, from its ScrollView's `onScroll`) and scrolls there in `onNavigate(href, event)`; left to itself the row last pressed stays lit. A row reaches 44 to a finger |
| A `Tooltip` shows while the pointer rests on its control or it has keyboard focus | on a phone a long press shows it, and it stays a moment after the finger lifts; a screen reader hears it as the control's hint (when `content` is words). On the web the same pointer, focus and Esc, drawn at the end of the page so nothing covers it (through `react-dom`, which react-native-web already brings) |
| A `Tooltip` with `disabled` never shows, and its control is not described by it | the same, and on a phone nothing of the tooltip's is put on the control: no long press, no hint. An app that keeps tooltips to the web passes `disabled` on a phone; the control stays the same element either way |
| A `Timeline` thread puts the time over who to 40em wide, or as `stacked` says | the same, to 640 wide, or as `stacked` says. What an entry holds is put up once and kept when the list is drawn again. An entry takes a `testID` and an `onLayout` on its own list item, to find it and to scroll to it. Something that happened whose `title` is not words has it under the line of who and when |
| A `Calendar` takes `headerExtra` between the month's name and the two buttons | the same; the name keeps the room that is left, on one line |
| A `Calendar` with `months` (2 or 3) draws them in equal columns, 24 between, that wrap where a month would be under 309 (the stylesheet's grid) | the same columns, worked out from the calendar's width as it is laid out (a column until then); one name and one pair of buttons over them, each month's name over its grid, and on the web the same keys: the arrows walk from one month into the next, Page Up and Down turn them |
| A `CardStrip` with `position` says where the person is among the cards ("3 of 8") in a caption 8 under them, at their end edge: the card with the keyboard's focus, else the one the row is slid to | the same caption and the same rule for how far the row is slid (`cardStripPosition`), read as the row scrolls; a phone has no keyboard's focus to follow. `positionLabel` and `onPosition` as on the web. Hidden from a screen reader, which the list has told already |
| An `Icon` takes HTML attributes on its `<svg>` | a View's props (`testID`, `nativeID`, `onLayout`) go to the box round the drawing |
| A `Tag` with `variant="solid"` is filled with its tone, and `size="small"` is 18 tall | the same colours and the same box |
| A `Table` with `variant="plain"` has no frame, no fill and no tinted header | the same |
| A `Panel` with `variant="gradient"` fades from `--nv-raised` to `--nv-shade` with a CSS gradient | the same two colours (`colors.raised`, `colors.shade`), drawn by a layer under the content |
| A control smaller than 44 reaches 44 to a finger (an unseen margin, `@media (pointer: coarse)`) | `hitSlop` on a phone. In a browser (react-native-web has no `hitSlop`) the same reach is an unseen box inside the control, under a finger only: `Button`, `Anchor`, `Callout`, `DateField`, `LanguageSwitcher`, `Menu`, `NavToggle`, `SegmentedControl`, `Select`, `Slider`, `Table`, `TextField` and `ToastHost` |
| A `Button`'s `wings` (the chevron of what opens, after its words) | the same, drawn by the part every chevron that opens uses; it jumps with Reduce Motion |
| A `Sheet`'s `onClosed`, after it has dropped away | the same; at once with Reduce Motion |
| A `Modal`'s and a `Sheet`'s `contentKey`: what it holds slides out as the new slides in, the box from the old size to the new, the dimmed page as it is; the keyboard goes to the window, which says the new title | the same motion from the same numbers (`windowSwap` in `shared/motion.json`), one or two frames later (the new content is measured first); the new title is announced (`announceForAccessibility`); a phone has no keyboard focus to move; at once with Reduce Motion |
| A `Modal`'s `onClosed`, after its 0.2s leaving | the same |
| An icon-alone ghost `Button`'s icon grows to 1.15 under the pointer and the keyboard (`iconGrow`) | the same prop and numbers (`motion.json`, `iconButton.grow`): it grows while pressed, and under a pointer or the keyboard on the web; still with Reduce Motion |
| A `Tag`'s `icon`: an icon's name or your own element before the words, 4 from them | the same prop and the same numbers (`tagMetrics.json`, `iconGap`); a named icon is drawn at the capitals' height in the words' colour |
| A `Menu`'s `ownPageOpens` (false, or a map of ids → false): a section's own page does not open it, only a page inside it | the same prop and the same rule (`shared/menuState.ts`) |
| A `Menu` item's `onHold` and `holdTime`: a row held for a second action, the ring a Button draws filling inside the row, and no press after it | the same fields: the long press, with `Button`'s ring (`HoldRing.tsx`) drawn inside the row; a nested group's title and a disabled row are not held |
| A `Checkbox`'s `trailing`: in the description (`aria-describedby`), before the hint | its words (a string, or a Tag's) are said with the hint (`accessibilityHint`); `pickListKey` (arrow keys between rows) is the web's only |
| A `Divider`'s dashed rule: a gradient, dashes 4 long and 4 apart | small boxes 4 long and 4 apart in a row, cut at the rule's end: the same picture |
| A `Divider`'s fold button: a small ghost Button's box by CSS (32 tall, 12 at the sides, the wash under the pointer) | the same box from Button's copied numbers, the wash while pressed (and under a pointer on the web build); the line stays 20 tall |
| A `Divider`'s `center`: a grid of three columns, the two sides as wide as each other while what they hold lets them be, so the middle is the row's own middle | a row of three Views: the two sides share the room the middle leaves and are never narrower than what they hold, so the middle is at the middle of that room (the same place when the label and the end are as wide as each other); the same 8 from the rule (`centerGap`), never over the label or the end, a string cut with an ellipsis |
| A `Divider`'s `end`: a slot as tall as the line (20) after the rule, centring its control by CSS | a View 20 tall after the rule, centring its child, the same 8 from the rule (`endGap`); with no fold, the separator and the control are two parts of one row, as on the web |
| An own mark as `icon` (`Divider`, `Tag`, a `Menu` row, `EmptyState`): CSS sets it to the icon's height and its width follows its `viewBox` | a phone cannot size an app's element: give the mark the height (`DIVIDER_ICON_HEIGHT`, `MENU_ICON_HEIGHT`, `EMPTY_STATE_ICON_HEIGHT`, `tagIconHeight(textPx)`) and its own width; `ownMark` gives it the words' colour as `color` unless it has one |
| A `Modal`'s and a `Sheet`'s `footerNote`: the action is described by it with `aria-describedby` | give the action an `accessibilityHint` with the same words |
| `Button` `iconGrow` with an own picture, `ThemeToggle` and `NavToggle`: under the pointer and with the keyboard on it (the CSS `scale` property) | while pressed too (a touch screen has no pointer), by `Animated`, as an icon-alone ghost's icon |
| A `Checkbox` on a touch screen: its words with 4 above and below, at least 44 (one line 44, two 48, three 68), by `pointer: coarse` | always (a phone is one): `touchPadTwoLines`, `fingerTarget` |
| `ImageViewer`'s current picture (an accent ring outside a gap) | no ImageViewer here yet; the numbers are copied (`imageViewerMetrics.json`: `currentRing`, `currentGap`, `thumbDim`, `focusOffset`) for the one that comes |
| A `Divider` with `collapsible`: the section folds by CSS (a grid row to nothing), hidden once shut | `Collapse`, on the same 0.3s and the same curve (`fold.section`); shut, the section leaves the screen; the button answers a press 44 tall always (`hitSlop`), the web only on a touch screen |
| A `TextField`'s `labelAction` and `trailing` | the same; the label's button reaches 44 to a finger |
| A `Sheet` over a field: the browser moves its own window for its keyboard | the sheet stands on the phone's keyboard with its footer's buttons, at most 92% of the room above it; a press on a button in it presses at once, the keyboard up; a press on the page behind puts the keyboard away first and leaves the sheet open |
| A `Button` that is `loading` keeps the keyboard's focus (`aria-busy`, `aria-disabled`, not `disabled`) | the same: it stays in the Tab order on the web, a press or a hold does nothing, and it shows no hover or pressed fill |
| A square `Button` (an icon or the wings alone) at `medium` or `small` reaches 44 on every side | the same (`hitSlop` on all four sides) |
| A `Timeline`'s title with an `href`, and its link to the whole list, are `<a>`; a date's exact day is its `<time>`'s title | `onNavigate(href, event)` hears the press (call `event.preventDefault()` to go to a screen of the app; else a phone opens it with Linking); a screen reader hears the exact day; a thread takes its phone layout to 640 wide; `title` and `author` can be anything to draw |

## Switch and Collapse

`Switch` has a web twin with the same props (`label`, `hideLabel`, `hint`, `checked`, `onChange`, `disabled`). The web draws its own (a 36 by 20 track, `src/shared/switchMetrics.json`), built as its Checkbox is, with the words after the switch; a phone keeps the device's own switch, the one its people already know, with the words before it and the switch at the end of the row. `@nurvus/ui` has no fold of its own yet, so `Collapse` has no web twin to be measured against: it follows NURVUS's rules (its colours by role, its type roles, its motion) and takes its behaviour from FieldRun's, which the phone kit is being built for.

**`Switch`**: the one on and off control, for something that takes effect at once (a `Checkbox` is for a yes or no sent with a form). It is the device's own switch in the theme's colours: off, the track is `border-strong`; on, `accent-fill` with the thumb in `on-accent`; off, the thumb is the page colour in a light theme and the text colour in a dark one.

```jsx
<Switch label="Available for runs" checked={ on } onChange={ setOn } />
<Switch label="Required" hideLabel checked={ required } onChange={ setRequired } />
```

| Prop | What it does |
| --- | --- |
| `label` (needed) | What it switches. Drawn before the switch (body, 16/24), and its name to a screen reader |
| `hideLabel` | The switch alone, for a row that already says what it switches; the label is still its name |
| `hint` | A quieter line under the label (the `hint` role, 12/16), heard as the description |
| `checked`, `onChange(checked)` | On or off, and the new value; without `checked` it holds its own |
| `disabled` | Half strength, does nothing |
| `style` | The row's (the switch's own with `hideLabel`) |

Only the switch presses, not the words. No haptic: an app that wants one calls it in `onChange`.

**`Collapse`**: what a fold shows and hides. Its height runs from 0 to its content's own and back in 0.3s on CSS's `ease`, nothing fades (a Menu section's motion; `COLLAPSE` holds the numbers). Open and at rest it is as tall as what it holds; shut, what it holds is not drawn; with Reduce Motion it opens and shuts at once.

```jsx
<Collapse open={ open }><View style={ { paddingTop: 16 } }>…</View></Collapse>
```

Put the space above the content inside it (its own padding), not between it and what comes before, or that space jumps in at once.

`useStill()` says whether the device asks for less motion, for an app's own moving views.
| A `Table` sizes each column by its words; any other column prop goes on its `<th>` and `<td>`s | columns share the room equally, or take a column's `style` (`{ width: 96 }`, `{ flex: 2 }`); a table wider than the screen goes in a sideways ScrollView of the app's; `aria-label` names it |
| A `Heatmap`'s tooltip under the pointer; a sideways slide of a finger along its days | the tooltip shows over the day a finger pressed and stays there; a press chooses the day (no slide); on the web the same pointer, keys and one tab stop; `locale` left out is the phone's own |

## NodeMap: the rules are here, the drawing is not

The web's `NodeMap` (a map of things joined by lines) draws on a 2D canvas. Its rules and numbers are in this package,
copied by machine as every part's are, and exported: `nodeMapLayout` (seeded start places and the force layout, run a
slice at a time, so it needs no worker), `nodeMapSwell` (the drift), `nodeMapPush`,
`nodeMapFit`, `nodeMapZoomAt`, `nodeMapPinch`, `nodeMapNearest` (which node a press means: 22 round a dot under a
finger), `nodeMapLevel` (what is drawn at a zoom: dots, titles, small cards, full cards) and `nodeMapStepOut`,
`nodeMapClusters` with `nodeMapClusterStep` and `nodeMapClusterCell` (which nodes are one body with their count),
`nodeMapOpenCluster`, `nodeMapBall` and `nodeMapUnravel` (the ball a fresh map opens from), `nodeMapDotSize`, `nodeMapApart` (which full cards have room),
`nodeMapTitleCap`, `nodeMapTitles`, `NODE_MAP` and `NODE_MAP_MOTION`, and the props the part will take
(`NodeMapProps`, with `nodeStyle` "auto", `clusters`, `unravel`, `sizeByLinks`, `clusterOpen`, `clusterMark`, `clusterSteps`, `fitMax`, `fitPadding`, `hintsAlign`, `controlsAlign`, `controlsInset`, `keysOnLabel`, `dragSelect`, `openOn` and `renderNode` as
on the web). Round fourteen's are here: `unlinkLabel`, `linkHoverLook`, `looseLabel`, `focusKey` and `centerOnOpen` in the props, and their rules: `nodeMapMiddle` (the middle of the room Fit uses, where an opened node is brought), `nodeMapLoose` (the nodes with no link, which `looseLabel` names), `nodeMapLinkMarch` (where the dashes of the link pointed at are, by the time), `nodeMapBoxTouches` (a box drawn to select takes every node it touches), `nodeMapTitleBox` (a dot's title is part of its target), `nodeMapLinkLong` and `nodeMapPullIn` (a new link that is too long brings the smaller side in, as one, to about a link's length). Round twelve's are here: links made and taken away by hand (`linkHandles`, `onLink`, `onUnlink`, `linkLabel`: `nodeMapHandles` and `nodeMapHandleAt` for the handles at the middle of a node's sides, 8 drawn in a 24 target; `nodeMapCanLink` and `nodeMapLinked` for what a link may end on; `nodeMapLinkFar` for a press near a link's line, within `NODE_MAP.linkReachTouch`, 12, under a finger; `nodeMapLinkSaid` for what a screen reader hears), and `nodeMapFitPads` (`fitPadding` as a number a side, for a screen's own controls over an edge of the map). Round eleven's are here: `nodeMapMaxZoom` (`maxZoom`: the closest zoom, 4 if left out, 8 at the most; `nodeMapLimits(fit, max)` takes it), `nodeMapLinkWidth` (`linkWidth`: 1, 1.5 or 2), `trail` (a bar that leaves out where the map is), and the slider's step and follow (`NODE_MAP.slideStep`, `NODE_MAP.slideEase`: a drag of it moves the map as the wheel does). Round ten's are here: `nodeMapControlsInset` (`controlsInset`: how far the hints and the bar are from the map's edge, 8, 16 or 24) and `nodeMapBallDotBy` (a dot on the ball by its node's links, `unravel.dot` as `{ from, to }`). Round nine's are here: `nodeMapFitPad` (what Fit keeps from the edge), `nodeMapReveal`, `nodeMapRevealSize` and `nodeMapBallTurned` (the ball turns while its dots come in), and `nodeMapSaid` (what a screen reader hears when the keyboard lands on a node). Round six's rules are here too: `nodeMapFitTight` and `nodeMapBounds` (Fit with 16 round what is drawn),
`nodeMapIsland`, `nodeMapNeighbours`, `nodeMapIslands`, `nodeMapDepth` and `nodeMapWhere` (one island at a time: `focus`,
`onFocusChange`, `focusOthers`, `islandLabels`, `focusControl`, `enter`, `enterOnZoom`), `nodeMapEase`, `nodeMapGlideMs`
and `nodeMapGlideView` (`glide`), `nodeMapMorph`, `nodeMapBallDot` and `nodeMapUnravelLook` (the ball on every show), and
the slider's `nodeMapSliderRange`, `nodeMapSliderAt`, `nodeMapSliderScale` and `nodeMapPercent` (`zoomSlider`, `surface`).

There is no `NodeMap` component yet, on purpose. Drawing 2,000 dots that move every frame with `react-native-svg`,
the one drawing library this package asks an app for, is too slow to ship as the same part, and the layer that is
fast enough (`@shopify/react-native-skia`) is a native module every app would have to install, with its own web
build, which the package does not ask for today. That is a decision for the package, not for one part. Until it is
made, a phone app shows the same things as a list, or draws the map itself from the rules above.

What is left for the native part: the drawing (dots, titles and small cards by the zoom, bodies with their count,
links in one path a look, the ball opening), the full cards as real views over it (`renderNode`), the drag, the
two-finger zoom and the double press, the Fit and Pause buttons, the pressed node's Panel, and the screen reader's
sentence. A phone has no pointer, so the push is the web's alone; `wheelNeedsKey` and its hint are too.

## A phone's spacing

On a phone (a window under 640 wide) the screen's edges and windows keep 16, and cards take 8 where a wider window
keeps 16, so content keeps the width and stays clear of the glass, while what a finger presses stays 44. The parts do
it themselves from the window's width (a Panel is 8 in; a Modal sits 16 from the screen's edges and is 16 in; a Sheet
keeps 16 at its sides), and
`cardGridColumns` gives a gap of 8 for a phone's two small columns and for one column under 640 wide. For your own screens the numbers are data, the same
ones `@nurvus/ui` has:

```tsx
import { PHONE, isPhone, pageFrame, phoneSpace } from '@nurvus/native';

const { width } = useWindowDimensions();
<View style={ { padding: pageFrame(width), gap: phoneSpace(16, width) } }>…</View> // 16 and 8 on a phone, 32 and 16 from 640 up
```

## Kept the same, by machine

Nothing here is typed twice. `node build.mjs copy` copies the themes, type scale, sizes, icons and the colour maths
from the design system's own files into `src/shared/` (every file says where it came from), and `build.mjs check`
fails when a copy is out of date. `npm test` compares every part's props, types and defaults with @nurvus/ui's. The
docs site measures each part against the web one in every theme (size, corners, colours, type) on every release.

MIT licensed. Part of [NURVUS](https://github.com/kwehhh/nurvus-design-system).
