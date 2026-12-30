import React from 'react';
import { Tag } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
// The parts @nurvus/native has today, read from its own index: never typed here.
import nativeIndex from '../../../native/src/index.ts?raw';
import T, { tx } from '../i18n/T';
import './Guides.scss';

const PARTS = [...nativeIndex.matchAll(/export \{ default as (\w+)/g)].map((m) => m[1]).sort();

const INSTALL = `npm install @nurvus/native react-native-svg react-native-safe-area-context
# React 18 or newer, React Native 0.76 or newer (Expo SDK 52 or newer).`;

const FIRST = `import { NurvusProvider, Button, Badge, Layout, Text } from '@nurvus/native';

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
}`;

const THEMES = `import { useColorScheme } from 'react-native';
import { NurvusProvider, useNurvusTheme } from '@nurvus/native';

// Follow the phone's light and dark: pick the pair yourself.
const scheme = useColorScheme();
<NurvusProvider theme={ scheme === 'dark' ? 'tokyo-neon' : 'apollo-white' }>

// Your own views take the theme's colours, the same roles as the web's --nv-* tokens.
const { colors } = useNurvusTheme();
<View style={ { backgroundColor: colors.bg, borderColor: colors.border } } />`;

const FONTS = `// One family for every weight (a variable font):
<NurvusProvider fonts={ { sans: 'Inter' } }>

// Or one family per weight, as @expo-google-fonts names them:
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
<NurvusProvider fonts={ { sans: { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold' } } }>`;

// What a phone does not have, and what to write in its place.
const DIFFERENT = [
  ['onClick', 'onPress'],
  ['<Text as="h2">', '<Text role="heading">: a phone has no elements, and its screen reader no heading levels'],
  ['href, target, rel, htmlType on a Button', 'None: open a link in onPress (Linking.openURL)'],
  ['className', 'None: style takes React Native styles'],
  ['Words straight in a Layout', 'Words in a Text: React Native draws words only inside one'],
  ['white-space: nowrap with an ellipsis', 'numberOfLines={ 1 } on the Text'],
  ['A Menu\'s links follow their href', 'The same hrefs: a press calls onNavigate(href, event), and the app goes there (Expo Router: router.push(href))'],
  ['Arrow keys in a Menu or on a Slider', 'None on a phone: a screen reader moves row by row, and swipes a Slider a step'],
];

/**
 * The React Native side of Get started, beside React and Respawn: @nurvus/native, the same parts with the same
 * names, props, defaults, themes and sizes, drawn with React Native's own views.
 */
export default function NativeGuide() {
  return (
    <div className="dx-page gd" data-native-guide="">
      <h1 className="dx-page-title"><T>React Native</T></h1>
      <p className="dx-lede"><T>
        <code>@nurvus/native</code> is NURVUS for iPhone and Android (and the web, through react-native-web): the same
        parts as <a href={ href('Guides', 'React') }>React</a>, with the same names, props, defaults, themes and
        sizes, drawn with React Native&apos;s own views instead of HTML and CSS. Every component page shows each
        example in React Native too: pick <strong>React Native</strong> above its code.
      </T></p>

      <h2 className="gd-h2"><T>Install</T></h2>
      <Example owner="Guide" code={ INSTALL } mode="static" lang="text" />
      <p className="gd-note"><T>
        react-native-svg (15) draws the icons and RadarChart. react-native-safe-area-context (4 or newer) keeps a
        Sheet and a Modal clear of the home bar: an Expo app has it, and Expo Router its SafeAreaProvider.
      </T></p>

      <h2 className="gd-h2"><T>Render a Component</T></h2>
      <p className="gd-p"><T>
        Wrap the app in <code>NurvusProvider</code> once: it carries the theme and the fonts to every part. Then import
        what you need.
      </T></p>
      <Example owner="Guide" code={ FIRST } mode="static" />

      <h2 className="gd-h2"><T>The Parts Today</T></h2>
      <p className="gd-p"><T>
        { PARTS.length } of the web&apos;s parts are in the package today, and more follow the same way, one at a time.
        Each links to its page, where the React Native tab shows it running.
      </T></p>
      <p className="gd-native-parts" data-native-parts={ PARTS.length }>
        { PARTS.map((name) => <a key={ name } href={ href('Components', name) }><Tag>{ name }</Tag></a>) }
      </p>

      <h2 className="gd-h2"><T>Themes</T></h2>
      <p className="gd-p"><T>
        <code>NurvusProvider theme</code> takes any NURVUS theme by its id, the same ones as the web (
        <a href={ href('Themes') }>Themes</a>). A phone does not switch by itself: read its light or dark setting and
        pass the theme you want for each.
      </T></p>
      <Example owner="Guide" code={ THEMES } mode="static" />

      <h2 className="gd-h2"><T>Type</T></h2>
      <p className="gd-p"><T>
        NURVUS draws in Inter (and JetBrains Mono for <code>mono</code>). A phone has only its system fonts until the
        app loads others, so without them the parts draw in the system&apos;s (SF Pro, Roboto). Load Inter, then tell
        NurvusProvider its name.
      </T></p>
      <Example owner="Guide" code={ FONTS } mode="static" />

      <h2 className="gd-h2"><T>What Differs on a Phone</T></h2>
      <p className="gd-p"><T>The props are the web&apos;s, except where a phone has no such thing.</T></p>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('On the web') }</th><th>{ tx('In React Native') }</th></tr></thead>
          <tbody>
            { DIFFERENT.map(([web, native]) => <tr key={ web }><td><code>{ tx(web) }</code></td><td className="gd-use">{ tx(native) }</td></tr>) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><T>Spacing and Sizes</T></h2>
      <p className="gd-p"><T>
        The same <a href={ href('Foundations', 'Spacing') }>8px grid</a>, in a phone&apos;s points: <code>Layout
        itemSpacing</code> takes 0, 2, 4, 8, 12, 16, 24, 32, 48 or 64, and every part&apos;s height, padding and
        corners are the web&apos;s numbers. They are copied from the design system&apos;s own files by machine, and
        each release measures every native part against the web one in every theme: size, corners, colours and type.
      </T></p>
      <p className="gd-p"><T>
        On a phone (a window under 640 wide) the screen&apos;s edges and windows keep 16, and cards take 8 where a
        wider window keeps 16 (<a href={ href('Foundations', 'Spacing') }>Spacing › On a Phone</a>): <code>Panel</code>{ ' ' }
        is 8 in from the window&apos;s width, <code>Modal</code> and <code>Sheet</code> keep 16, and <code>PHONE</code>,{ ' ' }
        <code>isPhone(width)</code>, <code>phoneSpace(16, width)</code> (a card&apos;s step) and{ ' ' }
        <code>pageFrame(width)</code> (the page&apos;s frame) give your own screens the same numbers.
      </T></p>

      <h2 className="gd-h2"><T>Versions</T></h2>
      <ul className="gd-list">
        <li><T><strong>React 18 or newer</strong>, <strong>React Native 0.76 or newer</strong> (Expo SDK 52 or newer).</T></li>
        <li><T>iPhone, Android, and the web through react-native-web.</T></li>
        <li><T>Published on its own: <code>@nurvus/native</code>, beside <code>@nurvus/ui</code> for the web.</T></li>
      </ul>
    </div>
  );
}
