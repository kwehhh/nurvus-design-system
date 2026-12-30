import React from 'react';
import { Table, Tag } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';

const ZERO = `import { createRoot } from 'react-dom/client';
import { Button } from '@nurvus/ui';

// No theme code: the page is Apollo White.
createRoot(document.getElementById('root')).render(<Button>Hello, World!</Button>);`;

const LOAD = `import '@nurvus/ui/themes/tokyo-neon.css';   // one theme, about 1 KB
import '@nurvus/ui/themes/all.css';          // or every theme, for a full theme menu`;

const DEFAULT_HTML = `// In your app's entry file: load the theme.
import '@nurvus/ui/themes/tokyo-neon.css';

<!-- index.html: and make it the page's default -->
<html data-theme="tokyo-neon">`;

const PICKER = `import React from 'react';
import { themes, setTheme, currentTheme } from '@nurvus/ui';

function ThemePicker() {
  const [id, setId] = React.useState(currentTheme().id);
  const pick = (event) => setId(setTheme(event.target.value).id);
  return (
    <label>
      Theme{' '}
      <select value={ id } onChange={ pick }>
        { themes.map((t) => <option key={ t.id } value={ t.id }>{ t.name }</option>) }
      </select>
    </label>
  );
}

<ThemePicker />`;

const NO_FLASH = `<!-- In <head>, before your bundle: the saved theme is on before the first paint. -->
<script>
  try {
    var t = localStorage.getItem('nurvus.theme');
    if (t === 'system') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'tokyo-neon' : 'apollo-white';
    if (t) document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
</script>`;

const SYSTEM = `import '@nurvus/ui/themes/tokyo-neon.css';   // the dark one (Apollo White is always there)
import { initTheme, setTheme, followsSystem } from '@nurvus/ui';

// Follow the device until the visitor picks a theme:
initTheme('system');

// Or a "System" item in a theme menu, saved like any choice:
setTheme('system');
followsSystem();   // true: tick "System"

// Another pair:
initTheme('system', { light: 'dopamine', dark: 'nether' });`;

const NESTED = `<html data-theme="apollo-white">
  <nav data-theme="tokyo-neon">…a dark sidebar in a light app…</nav>
</html>

// Or from code, without saving it as the visitor's choice:
setTheme('tokyo-neon', { root: navElement, persist: false });`;

const OWN_CSS = `.card {
  background: var(--nv-surface);
  color: var(--nv-text);
  border: 1px solid var(--nv-border);
}
.card a { color: var(--nv-accent); }`;

const LISTEN = `document.addEventListener('nurvus:themechange', (event) => {
  console.log('Now in', event.detail.name);   // the theme object
});`;

const API = [
  { name: 'setTheme(id, { root, persist, light, dark })', does: 'Applies a theme to <html> (or root) and saves it as the visitor\'s choice (persist: false to skip). \'system\' follows the device: light and dark name the pair, Apollo White and Tokyo Neon by default. Returns the theme applied.' },
  { name: 'initTheme(fallback, options)', does: 'Applies the saved theme, or fallback when nothing is saved. initTheme(\'system\') follows the device until the visitor picks. Only needed for a default other than Apollo White.' },
  { name: 'followsSystem(root)', does: 'true while <html> (or root) follows the device, setTheme(\'system\') being the last choice. Tick "System" in a menu with it.' },
  { name: 'SYSTEM_THEMES', does: '{ light: \'apollo-white\', dark: \'tokyo-neon\' }, the pair \'system\' picks from when given no other.' },
  { name: 'currentTheme(root)', does: 'The theme applied right now (Apollo White when none is set).' },
  { name: 'getTheme(id)', does: 'One theme object: id, name, mode, keywords, colors…' },
  { name: 'themes', does: 'Every theme, in menu order. Build a picker from it.' },
  { name: 'THEME_STORAGE_KEY', does: '"nurvus.theme", the localStorage key the choice is saved under.' },
  { name: 'THEME_CHANGE_EVENT', does: '"nurvus:themechange", fired after every setTheme, and when a device followed with \'system\' switches; detail is the theme.' },
];

function Step({ n, title, children }) {
  return (
    <section className="gd-step">
      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">{ n }</span><T>{ title }</T></h2>
      { children }
    </section>
  );
}

/** For app developers: how a theme gets applied, switched, remembered and nested. */
export default function ApplyingTheme() {
  const columns = [
    { dataKey: 'name', title: 'API', render: (value) => <code>{ value }</code> },
    { dataKey: 'does', title: tx('What it does') },
  ];
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Applying a Theme') }</h1>
      <p className="dx-lede"><T>
        Themes need no setup. Import any component and the page is Apollo White. Other themes load only if you
        ask for them, one small file each. Everything below is optional: more themes, a different default, a theme
        picker, a dark part of a light page.
      </T></p>

      <Step n={ 1 } title="Zero Setup">
        <p><T>The package's core CSS carries one theme, Apollo White. With no <code>data-theme</code> anywhere, that's what the page gets.</T></p>
        <Example owner="Guide" code={ ZERO } mode="static" />
      </Step>

      <Step n={ 2 } title="Load the Themes You Offer">
        <p><T>
          Every other theme is its own file, about 1 KB. Import the ones your app offers, or <code>all.css</code> for a
          full theme menu. A theme you don't import never reaches your users. If you switch to a theme whose file isn't
          loaded, <code>setTheme</code> says so in the console and names the file.
        </T></p>
        <Example owner="Guide" code={ LOAD } mode="static" />
      </Step>

      <Step n={ 3 } title="A Different Default">
        <p><T>Load that theme's file and put its name on <code>&lt;html&gt;</code>. No theme code needed.</T></p>
        <Example owner="Guide" code={ DEFAULT_HTML } mode="static" />
      </Step>

      <Step n={ 4 } title="Let People Switch">
        <p><T>
          <code>setTheme(id)</code> applies a theme and saves it. On the next visit the package brings the saved
          theme back by itself when it loads: no code for that either. A picker can only offer the themes you loaded
          (this site loads all of them). This one is live; it switches this site (which itself keeps nothing
          between visits: a reload brings Apollo White back).
        </T></p>
        <Example owner="Guide" code={ PICKER } codeOpen />
      </Step>

      <Step n={ 5 } title="Follow the Device">
        <p><T>
          <code>'system'</code> picks Apollo White when the device is in Light Mode and Tokyo Neon in Dark Mode, and
          switches when the device does, like a phone going dark at sunset. Picking any other theme stops it. It's
          saved as <code>system</code>, so the next visit follows the device too.
        </T></p>
        <Example owner="Guide" code={ SYSTEM } mode="static" />
      </Step>

      <Step n={ 6 } title="No Flash on Reload">
        <p><T>
          The package restores the saved theme when your JavaScript loads, a moment after the first paint. To have it
          on from the very first frame, add this to <code>&lt;head&gt;</code>. With <code>system</code> saved it picks by
          the device (put your own pair's names in, if you gave one).
        </T></p>
        <Example owner="Guide" code={ NO_FLASH } mode="static" />
      </Step>

      <Step n={ 7 } title="Theme One Part of a Page">
        <p><T>Themes nest: any element can carry its own, like a dark sidebar in a light app.</T></p>
        <Example owner="Guide" code={ NESTED } mode="static" />
      </Step>

      <Step n={ 8 } title="Use the Colors in Your Own CSS">
        <p><T>
          Style your own UI with the role tokens, never raw hex. They mean the same thing in every theme, so your
          screens follow the theme too. <a href={ href('Themes', 'Apollo White') }>Each theme's page</a> lists all of them.
        </T></p>
        <Example owner="Guide" code={ OWN_CSS } mode="static" lang="text" />
      </Step>

      <Step n={ 9 } title="React to a Change">
        <Example owner="Guide" code={ LISTEN } mode="static" />
      </Step>

      <h2 className="gd-h2"><T>The Theme API</T> <Tag tone="accent">@nurvus/ui</Tag></h2>
      <Table className="gd-api" columns={ columns } data={ API.map((row) => ({ ...row, does: tx(row.does) })) } />
    </div>
  );
}
