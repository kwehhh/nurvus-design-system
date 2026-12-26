# @nurvus/native

The NURVUS design system for React Native: iPhone, Android, and the web through react-native-web. The same parts as
[@nurvus/ui](https://www.npmjs.com/package/@nurvus/ui), with the same names, props, defaults, themes and sizes, drawn
with React Native's own views instead of HTML and CSS. Every component page on [design.nurvus.ai](https://design.nurvus.ai/)
shows each example in React Native too: pick **React Native** above its code.

So far: **Text, Button, Badge, Layout, Icon, Tag, Avatar, Progress, Checkbox, Panel, ImageFallback, ThemeSwatch, ThemeToggle, OptionCard, TextField, Sheet, DownloadCard, Modal, Menu, Link, Callout, SegmentedControl, Select, DateField, ToastHost, RadarChart (the first chart) and Slider** (Menu: navigation and actions; its tree, `kind="tree"`, not yet). More parts follow the same way, one at a time.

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
| A `Select`'s keys (↓ ↑ Home End, typing to find an option, Enter, Esc) and its `id` | none: a phone has no keys, and its screen reader needs no ids; a press opens the list under the button (above it when there is no room below), a press picks, the back button or a press outside closes it; to a finger the button and each option reach 44 |
| A `DateField` opens NURVUS's month grid under it with a mouse (`calendar={ false }`: the browser's calendar), and the system's picker on a touch screen | NURVUS's month grid, always, in a `Sheet` (a phone has no browser calendar; `calendar` changes nothing); its days 44 to a finger; `onChange(day, event)`'s event is the press on the day |
| `ToastHost`'s `--toast-bottom` (over a tab bar) | `style={ { bottom: 80 } }`; put the one `ToastHost` last in the app's root view, so it shows over every screen |
| `ToastHost`: several toasts stacked, a pile from three | One card: the newest shows, and the one before it comes back when that one goes; each still stays its own time (3 seconds, longer words longer) |

## Kept the same, by machine

Nothing here is typed twice. `node build.mjs copy` copies the themes, type scale, sizes, icons and the colour maths
from the design system's own files into `src/shared/` (every file says where it came from), and `build.mjs check`
fails when a copy is out of date. `npm test` compares every part's props, types and defaults with @nurvus/ui's. The
docs site measures each part against the web one in every theme (size, corners, colours, type) on every release.

MIT licensed. Part of [NURVUS](https://github.com/kwehhh/nurvus-design-system).
