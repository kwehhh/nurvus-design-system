import React from 'react';
import { Badge, Button, Icon, ICON_NAMES, ICONS, iconWeight } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import IconWeights from './IconWeights';
import './Icons.scss';

const SIZES = [
  { id: 'em', name: '1em', size: '1em' },
  { id: '16', name: '16', size: 16 },
  { id: '20', name: '20', size: 20 },
  { id: '24', name: '24', size: 24 },
];

const GROUPS = [
  ['Navigation', ['menu', 'close', 'home', 'panel-left', 'chevron-down', 'chevron-up', 'chevron-left', 'chevron-right', 'arrow-left', 'arrow-right', 'arrow-up', 'arrow-down', 'chevron-up-down', 'external-link', 'more-horizontal', 'more-vertical', 'maximize', 'minimize']],
  ['Actions', ['add', 'remove', 'edit', 'copy', 'delete', 'download', 'upload', 'search', 'filter', 'sliders', 'settings', 'refresh', 'undo', 'redo', 'share', 'play', 'pause', 'sign-out', 'save', 'zoom-in', 'zoom-out', 'scissors', 'crop', 'ruler', 'move', 'grip', 'flip-horizontal', 'flip-vertical', 'rotate-cw', 'rotate-ccw']],
  ['Status', ['check', 'info', 'warning', 'error', 'help', 'circle', 'check-circle', 'add-circle', 'alert-circle', 'shield-check']],
  ['People and Time', ['user', 'users', 'mail', 'bell', 'calendar', 'clock', 'alarm', 'repeat', 'globe', 'map-pin', 'navigate', 'compass']],
  ['Talk and Capture', ['chat', 'chat-filled', 'chats', 'phone', 'smartphone', 'radio', 'camera', 'video']],
  ['Work and Places', ['briefcase', 'building', 'storefront', 'hammer']],
  ['Things', ['file', 'note', 'folder', 'archive', 'image', 'image-off', 'layers', 'grid', 'list', 'align-left', 'tag', 'bookmark', 'pin', 'star', 'heart', 'eye', 'eye-off', 'lock', 'unlock', 'link']],
  ['Theme and Code', ['sun', 'moon', 'contrast', 'palette', 'sparkles', 'zap', 'code', 'terminal']],
  ['Tab Bar (Ionicons)', ['tab-today', 'tab-add', 'tab-briefcase', 'tab-chats', 'tab-settings', 'tab-compass']],
];

// Every dimension on one table, for designers drawing a new icon and for anyone placing one.
const SPEC = [
  ['Grid', '24 by 24 units', 'The viewBox of every icon.'],
  ['Live area', '20 by 20', '2 units of room on every side; nothing is drawn in it.'],
  ['Line', '2 units, round ends and corners', 'The tab- set: 1.5 (Ionicons\' own).'],
  ['Corners', 'radius 2', 'Circles inside an icon: radius 9.'],
  ['Keylines', 'circle r 10, square 18 (corners 2)', 'So a round shape and a square one look the same size.'],
  ['Sizes', 'Beside words: a capital\'s height. Fixed: 16, 20, 24 px', 'The table below says where each goes.'],
  ['Color', 'currentColor', 'The text\'s color, so it follows every theme.'],
  ['Beside a label', '8 apart in a Button, 4 in running text', 'A Button\'s icon prop sets both the size and the gap.'],
  ['To the finger', '44 by 44', 'An icon button is at least 32 drawn (20 icon), and reaches 44 on a touch screen.'],
];

const USE = `import { Icon } from '@nurvus/ui';

<Icon name="search" />                     // beside words: as tall as their capitals
<Icon name="info" label="Information" />   // standing alone: say what it means
<Icon name="close" size={ 20 } />          // or a fixed size in pixels

// Respawn: the same icon as an <svg> element
import { Icon } from '@nurvus/ui/respawn';
document.body.append(Icon({ name: 'check' }));`;

/** The 24-unit grid: the artboard, the 2-unit padding, the keylines, an icon on top. */
function GridPlate({ name }) {
  const lines = Array.from({ length: 25 }, (_, i) => i);
  return (
    <svg className="ic-plate" viewBox="-1 -1 26 26" role="img" aria-label={ tx(`The ${name} icon on the 24-unit grid`) }>
      { lines.map((i) => <line key={ `v${i}` } x1={ i } y1="0" x2={ i } y2="24" className="ic-grid-line" />) }
      { lines.map((i) => <line key={ `h${i}` } x1="0" y1={ i } x2="24" y2={ i } className="ic-grid-line" />) }
      <rect x="2" y="2" width="20" height="20" className="ic-keyline" />
      <circle cx="12" cy="12" r="10" className="ic-keyline" />
      <rect x="3" y="3" width="18" height="18" rx="2" className="ic-keyline ic-keyline-soft" />
      <g fill="none" stroke="currentColor" strokeWidth={ iconWeight(name) } strokeLinecap="round" strokeLinejoin="round" className="ic-plate-icon">
        { ICONS[name].map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs })) }
      </g>
    </svg>
  );
}

/** The icon set: how sizing in em works, the grid, every icon (click to copy). */
export default function Icons() {
  const [query, setQuery] = React.useState('');
  const [size, setSize] = React.useState('24');
  const [copied, setCopied] = React.useState('');
  const timer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const q = query.trim().toLowerCase();
  const chosen = SIZES.find((s) => s.id === size);
  const copy = (name) => {
    const code = `<Icon name="${name}" />`;
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    setCopied(name);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(''), 1500);
  };

  return (
    <div className="dx-page gd ic">
      <h1 className="dx-page-title">{ t('Icons') }</h1>
      <p className="dx-lede"><T>
        { ICON_NAMES.length } icons on one grid, in the text's color. All but six are drawn for NURVUS, at one line
        weight. The six are the tab bar's, from Ionicons (MIT), at their own lighter line.
      </T></p>

      <h2 className="gd-h2"><T>Dimensions</T></h2>
      <div className="dx-table-scroll">
        <table className="gd-scale ic-spec">
          <thead><tr><th>{ tx('What') }</th><th>{ tx('Value') }</th><th>{ tx('Note') }</th></tr></thead>
          <tbody>
            { SPEC.map(([what, value, note]) => (
              <tr key={ what }><td><strong>{ tx(what) }</strong></td><td className="gd-value">{ tx(value) }</td><td className="gd-use">{ tx(note) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><T>Sized by Its Words</T></h2>
      <p className="gd-p"><T>
        An icon with no <code>size</code> fits the words beside it: its drawing runs from the baseline to the top of a
        capital letter, so it is never taller than its words. A capital is 0.7275 of the text size in the sans
        typeface, and the drawing is 20 of the grid&apos;s 24, so the icon&apos;s box is 0.873em: 12.2 pixels beside
        14px text (10.2 drawn), 14 beside 16px (11.6 drawn). A box as tall as the text size made the icon stand over
        the capitals and look bigger than its words. When someone makes their text bigger, the icons grow with it. It
        takes the text&apos;s color too (<code>currentColor</code>), so it follows every theme. The gap to the words
        is a word space in running text, and 4 in a row that sets its own gap.
      </T></p>
      <div className="ic-scale">
        <span className="ic-caption"><Icon name="check" /> Caption, 14px</span>
        <span className="ic-body"><Icon name="check" /> Body, 16px</span>
        <span className="ic-title"><Icon name="check" /> Title, 22px</span>
        <span className="ic-display"><Icon name="check" /> 32px</span>
      </div>
      <p className="gd-p"><T>
        An icon on its own (in a button with no words) takes a fixed size from the table below. Give it a
        <code>label</code> then, so screen readers can say what it does. <code>size=&quot;1em&quot;</code> still
        draws a box as tall as the text size, for a mark that is not beside words.
      </T></p>

      <h2 className="gd-h2"><T>Sizes</T></h2>
      <p className="gd-p"><T>One size beside words and three fixed ones, so icons side by side always match:</T></p>
      <table className="gd-scale ic-sizes">
        <thead><tr><th>{ tx('Size') }</th><th>{ tx('Where') }</th><th aria-label={ tx('Example') } /></tr></thead>
        <tbody>
          <tr><td className="gd-value">{ tx('Cap height') }</td><td className="gd-use"><T>Beside words (no <code>size</code>): drawn as tall as a capital, standing on the baseline; it follows the text, and grows when people enlarge it.</T></td><td><span className="ic-body"><Icon name="check" /> Saved</span></td></tr>
          <tr><td className="gd-value">16px</td><td className="gd-use"><T>Dense spots: table rows, tags, small buttons.</T></td><td><Icon name="settings" size={ 16 } /></td></tr>
          <tr><td className="gd-value">20px</td><td className="gd-use"><T>Icon buttons and the header: a 20px icon in a 32 by 32 button. The sidebar button, the theme button and GitHub are all 20.</T></td><td><Icon name="panel-left" size={ 20 } /> <Icon name="contrast" size={ 20 } /></td></tr>
          <tr><td className="gd-value">24px</td><td className="gd-use"><T>Standing alone, larger: a tab bar or a sidebar (the <code>tab-</code> set), empty states, feature lists.</T></td><td><Icon name="layers" size={ 24 } /> <Icon name="tab-today" size={ 24 } /></td></tr>
        </tbody>
      </table>
      <p className="gd-note"><T>
        Other people&apos;s marks (the GitHub logo) are drawn inside the same 20-unit live area as ours (the 24-unit grid
        less its 2-unit margin), so a 20px GitHub mark looks as big as a 20px icon beside it, not bigger.
      </T></p>

      <h2 className="gd-h2"><T>In a Button</T></h2>
      <p className="gd-p"><T>
        Use the Button&apos;s <code>icon</code> prop: it sizes the icon to the button and puts it 8 before the
        label. Beside a label the icon is as tall as the label&apos;s capitals, with a 1.5px line; alone it is 20px
        (16px on mini) with the set&apos;s own line (A Button&apos;s Icon, Measured, below). An action that adds leads with <code>add</code>.
      </T></p>
      <div className="ic-scale ic-center">
        <Button icon="add">Create Run</Button>
        <Button type="secondary" icon="add">Add Photo</Button>
        <Button type="secondary" size="small" icon="add">Add a Note</Button>
      </div>

      <h2 className="gd-h2"><T>With a Count</T></h2>
      <p className="gd-p"><T>
        A <a href={ href('Components', 'Badge') }>Badge</a> pinned to an icon says how many are waiting: centered on
        its top-right corner, ringed in the page&apos;s color, hidden at 0. Give it a <code>label</code>, so a screen
        reader hears &quot;2 unread messages&quot;, not &quot;2&quot;.
      </T></p>
      <div className="ic-scale ic-center ic-pinned">
        <Badge count={ 1 } label="1 unread message"><Icon name="tab-chats" size={ 24 } /></Badge>
        <Badge count={ 2 } label="2 runs waiting on you"><Icon name="tab-briefcase" size={ 24 } /></Badge>
        <Badge count={ 120 } label="120 notifications"><Icon name="bell" size={ 24 } /></Badge>
      </div>

      <h2 className="gd-h2"><T>The Grid</T></h2>
      <div className="ic-grid-row">
        <GridPlate name="layers" />
        <ul className="gd-list">
          <li><T><strong>24 by 24 units</strong>, with 2 units of room on every side: the live area is 20 by 20 (pink).</T></li>
          <li><T><strong>Lines 2 units wide</strong>, round ends and corners. Beside 16px text a line is 1.2 pixels, at a fixed 16 it is 1.3.</T></li>
          <li><T><strong>Keylines</strong> keep different shapes the same visual size: a circle of radius 10, a square of 18 with corners of 2.</T></li>
          <li><T><strong>Corners</strong> of radius 2; circles inside icons have radius 9.</T></li>
          <li><T>Shapes are lines, not fills, so every icon has the same weight beside text.</T></li>
        </ul>
      </div>

      <h2 className="gd-h2"><T>Every Icon</T></h2>
      <div className="ic-tools">
        <label className="ic-search">
          <Icon name="search" size={ 16 } />
          <input type="search" placeholder={ tx('Find an icon') } aria-label={ tx('Find an icon') } value={ query } onChange={ (e) => setQuery(e.target.value) } />
        </label>
        <div className="dx-switch" role="group" aria-label={ tx('Icon size') }>
          { SIZES.map((s) => <button key={ s.id } type="button" aria-pressed={ size === s.id } onClick={ () => setSize(s.id) }>{ s.name }</button>) }
        </div>
      </div>
      <p className="gd-note"><T>Click an icon to copy its code.</T></p>
      { GROUPS.map(([group, names]) => {
        const shown = names.filter((n) => !q || n.includes(q));
        if (!shown.length) return null;
        return (
          <section key={ group } className="ic-group">
            <h3 className="gd-h3"><T>{ group }</T></h3>
            <ul className="ic-gallery">
              { shown.map((name) => (
                <li key={ name }>
                  <button type="button" className="ic-tile" data-icon-tile={ name } onClick={ () => copy(name) } aria-label={ `${name}: ${tx('copy')} <Icon name="${name}" />` }>
                    <span className="ic-tile-icon"><Icon name={ name } size={ chosen.size } /></span>
                    <span className="ic-tile-name">{ copied === name ? tx('Copied') : name }</span>
                  </button>
                </li>
              )) }
            </ul>
          </section>
        );
      }) }
      { q && !ICON_NAMES.some((n) => n.includes(q)) && <p className="gd-note">No icon called “{ query }” yet.</p> }

      <h2 className="gd-h2"><T>The Tab Bar's Icons</T></h2>
      <p className="gd-p"><T>
        The six <code>tab-</code> icons are Ionicons&apos; outline icons (version 7.2.2, MIT License, © Ionic), moved
        onto this grid by scaling alone, so they draw exactly as Ionicons does. Their line is 1.5 units, Ionicons&apos;
        own, not 2: at the bottom of a phone, five icons in a row read cleaner a little lighter. Use them in a tab bar;
        inside a page, use the drawn ones (<code>calendar</code>, <code>settings</code>, <code>chats</code>…). The
        licence is at the end of <code>src/icons.ts</code>.
      </T></p>

      <h2 className="gd-h2"><T>Using Them</T></h2>
      <Example owner="Guide" code={ USE } mode="static" />
      <p className="gd-note"><T>
        The props: <a href={ href('Components', 'Icon') }>Icon</a>. The names are typed (<code>IconName</code>), so an
        editor lists them and catches a typo.
      </T></p>

      <IconWeights />
    </div>
  );
}
