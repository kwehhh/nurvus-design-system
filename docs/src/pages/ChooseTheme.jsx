import React from 'react';
import { Icon, OptionCard, ThemeSwatch } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';
import './ChooseTheme.scss';

// From WordMe.sh's account panel: its light theme choice. The new part is ThemeSwatch, and OptionCard's media to
// hold it.

const THEMES = [
  ['paper', 'Paper', 'Warm paper, one blue'],
  ['dopamine', 'Dopamine', 'Cream, peach and magenta'],
  ['newsprint', 'Newsprint', 'Black ink, a yellow highlighter'],
];
const NAMES = Object.fromEntries(THEMES.map(([id, name]) => [id, name]));
const IDS = THEMES.map(([id]) => id);
const SURPRISE = 'surprise';

/**
 * The choice as WordMe.sh draws it: "Surprise me" and three light themes, each a card with the theme drawn in its own
 * colors, and a line under them saying what happens. The example around it turns into the theme it shows, as the app
 * does. `stage` freezes the theme around it (the drawings in Apollo White and Tokyo Neon).
 */
function ThemeChoice({ id, start = null, stage }) {
  const [choice, setChoice] = React.useState(start);
  // "Surprise me": a theme drawn once, when the page loads, so nothing changes while you read.
  const [drawn] = React.useState(() => IDS[Math.floor(Math.random() * IDS.length)]);
  const showing = choice || drawn;
  return (
    <div className="ct-stage" data-theme={ stage || showing }>
      <section className="ct-panel" aria-labelledby={ `${id}-title` }>
        <h3 className="ct-title" id={ `${id}-title` }><Icon name="palette" />Light Theme</h3>
        <div className="ct-grid" role="radiogroup" aria-labelledby={ `${id}-title` }>
          <OptionCard
            emphasis="outline"
            name={ `${id}-theme` }
            value={ SURPRISE }
            media={ <ThemeSwatch theme={ IDS } /> }
            title="Surprise me"
            description="A different one each visit"
            checked={ choice === null }
            onChange={ () => setChoice(null) }
          />
          { THEMES.map(([theme, name, hint]) => (
            <OptionCard
              key={ theme }
              emphasis="outline"
              name={ `${id}-theme` }
              value={ theme }
              media={ <ThemeSwatch theme={ theme } /> }
              title={ name }
              description={ hint }
              checked={ choice === theme }
              onChange={ setChoice }
            />
          )) }
        </div>
        <p className="ct-said" aria-live="polite">
          { choice ? 'Saved with your account, so every device you sign in on uses it.' : `This visit: ${NAMES[showing]}. Pick one to keep it.` }
          { ' ' }Dark mode always uses Outworld.
        </p>
      </section>
    </div>
  );
}

const MEASURES = [
  ['A card', 'OptionCard, outline', 'A real radio drawn as a card: the whole card is the target, at least 48 tall. Outline, not fill, when it is chosen: a filled card would put the accent around the swatch, and the swatch has to show its own theme\'s colors.'],
  ['Across', '2, each at least 240', 'Two across where each card gets 240 (15rem) or more; one under the other below that (an iPhone). Four choices make a square, as WordMe.sh\'s panel has them.'],
  ['Between them', '8', 'One group of choices (Spacing, Same group).'],
  ['The swatch', '40 × 32, corners 8', 'ThemeSwatch at its default size, in the icon\'s place: the theme\'s page with its control edge, a card on it, a dot of its accent.'],
  ['Surprise me', 'A fan of the themes', 'ThemeSwatch with the themes it picks from: each 60% of the box, top left to bottom right.'],
  ['The words under it', '14, muted, 8 below', 'Body small in the muted text: what happens now, in a sentence.'],
  ['Its name', 'A heading', 'The section\'s heading names the group (aria-labelledby): "Light Theme".'],
];

const REACT = `import React from 'react';
import { OptionCard, ThemeSwatch } from '@nurvus/ui';
// Each theme the swatches draw must be loaded (or '@nurvus/ui/themes/all.css').
import '@nurvus/ui/themes/paper.css';
import '@nurvus/ui/themes/dopamine.css';
import '@nurvus/ui/themes/newsprint.css';

const THEMES = [
  ['paper', 'Paper', 'Warm paper, one blue'],
  ['dopamine', 'Dopamine', 'Cream, peach and magenta'],
  ['newsprint', 'Newsprint', 'Black ink, a yellow highlighter'],
];

// choice: a theme's id, or null for "Surprise me"; showing: the theme on the page now.
function LightTheme({ choice, showing, onChange }) {
  return (
    <section aria-labelledby="light-theme-title">
      <h3 id="light-theme-title">Light Theme</h3>
      <div className="theme-grid" role="radiogroup" aria-labelledby="light-theme-title">
        <OptionCard emphasis="outline" name="light-theme" value="surprise"
          media={ <ThemeSwatch theme={ THEMES.map(([id]) => id) } /> }
          title="Surprise me" description="A different one each visit"
          checked={ choice === null } onChange={ () => onChange(null) } />
        { THEMES.map(([id, name, hint]) => (
          <OptionCard key={ id } emphasis="outline" name="light-theme" value={ id }
            media={ <ThemeSwatch theme={ id } /> }
            title={ name } description={ hint }
            checked={ choice === id } onChange={ onChange } />
        )) }
      </div>
      <p className="theme-said" aria-live="polite">
        { choice
          ? 'Saved with your account, so every device you sign in on uses it.'
          : \`This visit: \${ THEMES.find(([id]) => id === showing)[1] }. Pick one to keep it.\` }
      </p>
    </section>
  );
}

/* .theme-grid {
     display: grid;
     grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
     gap: var(--space--8);
   }
   .theme-said { margin-top: var(--space--8); color: var(--nv-text-muted); font-size: 0.875rem; } */`;

const RESPAWN = `import { OptionCard, ThemeSwatch, spawn } from '@nurvus/ui/respawn';

const said = spawn({ tag: 'p', className: 'theme-said', 'aria-live': 'polite' });
const pick = (value) => {
  said.textContent = value === 'surprise' ? 'A different one each visit.' : 'Saved with your account.';
};
app.append(spawn({
  tag: 'section', 'aria-labelledby': 'light-theme-title',
  children: [
    { tag: 'h3', id: 'light-theme-title', children: 'Light Theme' },
    {
      className: 'theme-grid', role: 'radiogroup', 'aria-labelledby': 'light-theme-title',
      children: [
        OptionCard({ emphasis: 'outline', name: 'light-theme', value: 'surprise', checked: true, onChange: pick,
          media: ThemeSwatch({ theme: ['paper', 'dopamine', 'newsprint'] }),
          title: 'Surprise me', description: 'A different one each visit' }),
        OptionCard({ emphasis: 'outline', name: 'light-theme', value: 'paper', onChange: pick,
          media: ThemeSwatch({ theme: 'paper' }), title: 'Paper', description: 'Warm paper, one blue' }),
      ],
    },
    said,
  ],
}));`;

/** Patterns: choosing a theme, each choice drawn in its own colors, with "Surprise me". */
export default function ChooseThemePage() {
  return (
    <div className="dx-page gd ct">
      <h1 className="dx-page-title">{ t('Choose a Theme') }</h1>
      <p className="dx-lede"><T>
        Let people pick the theme they like, each choice drawn small in its own colors, so they can tell the themes
        apart before they pick; and &ldquo;Surprise me&rdquo;, for anyone who&apos;d rather not choose. From
        WordMe.sh&apos;s account panel.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>
        Pick a theme: the example turns into it at once, and the line under the cards says it is kept. &ldquo;Surprise
        me&rdquo; drew one when this page loaded, and says which.
      </T></p>
      <ThemeChoice id="ct-try" />

      <h2 className="gd-h2"><T>When to Use It</T></h2>
      <ul className="gd-list">
        <li><T><strong>Settings, where the theme is a taste.</strong> An account panel or a preferences page: a few themes that all work, and the person picks the one they like.</T></li>
        <li><T><strong>Two to five themes.</strong> Each needs its own card and its own swatch; more than five is a gallery, not a choice (the <a href={ href('Themes') }>Themes</a> page is one).</T></li>
        <li><T><strong>When picking is optional.</strong> &ldquo;Surprise me&rdquo; first, and chosen until they pick: nobody has to decide anything to start.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>Light or dark.</strong> That is a mode, not a taste: a switch, or <code>setTheme(&apos;system&apos;)</code> to follow the device (<a href={ href('Themes', 'Applying a theme') }>Applying a Theme</a>).</T></li>
        <li><T><strong>Themes for one mode, shown in the other.</strong> Offer the themes that fit the mode the choice is for, and say what the other mode does in the words under it (&ldquo;Dark mode always uses Outworld&rdquo;).</T></li>
        <li><T><strong>Swatches alone.</strong> A row of colored squares with no names asks people to read colors; the title names each one, and the swatch only shows it.</T></li>
      </ul>

      <h2 className="gd-h2"><T>The Words Under It</T></h2>
      <p className="gd-p"><T>One sentence that says what happens now, and changes when the choice does:</T></p>
      <ul className="gd-list">
        <li><T><strong>Surprise me:</strong> which theme this visit drew, and how to keep it: &ldquo;This visit: Paper. Pick one to keep it.&rdquo;</T></li>
        <li><T><strong>A theme picked:</strong> where it is kept: &ldquo;Saved with your account, so every device you sign in on uses it.&rdquo; (Or &ldquo;on this device&rdquo;, if that is where.)</T></li>
        <li><T><strong>The other mode:</strong> what it does, if the choice doesn&apos;t cover it: &ldquo;Dark mode always uses Outworld.&rdquo;</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Part') }</th><th>{ tx('Value') }</th><th>{ tx('Why') }</th></tr></thead>
          <tbody>
            { MEASURES.map(([part, value, why]) => (
              <tr key={ part }><td><strong>{ tx(part) }</strong></td><td className="gd-value">{ tx(value) }</td><td className="gd-use">{ tx(why) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><T>In a Light and a Dark Theme</T></h2>
      <p className="gd-p"><T>
        The same choice on an Apollo White page and a Tokyo Neon one, with Paper picked. The cards follow the page; each
        swatch keeps its own theme&apos;s colors, because it carries that theme itself.
      </T></p>
      <div className="ct-both">
        <figure className="ct-figure"><figcaption><T>Apollo White (light)</T></figcaption><ThemeChoice id="ct-light" start="paper" stage="apollo-white" /></figure>
        <figure className="ct-figure"><figcaption><T>Tokyo Neon (dark)</T></figcaption><ThemeChoice id="ct-dark" start="paper" stage="tokyo-neon" /></figure>
      </div>

      <h2 className="gd-h2"><T>Keyboard and Screen Readers</T></h2>
      <ul className="gd-list">
        <li><T><strong>One group of real radios.</strong> Tab enters the group once, on the chosen card; the arrow keys move the choice, and the page turns into it as they do. Its focus ring is the accent, 2 wide and 2 out.</T></li>
        <li><T><strong>Named by its heading.</strong> The cards sit in <code>role=&quot;radiogroup&quot;</code> with <code>aria-labelledby</code> on the heading, so screen readers hear &ldquo;Light Theme, radio group&rdquo;, then &ldquo;Paper, Warm paper, one blue, radio button, 2 of 4&rdquo;.</T></li>
        <li><T><strong>The swatches say nothing.</strong> They are hidden (the title says the theme&apos;s name), so nothing is read twice.</T></li>
        <li><T><strong>Chosen is never color alone.</strong> The radio&apos;s own state, the filled disc, and a 2px accent edge.</T></li>
        <li><T><strong>What happened is said.</strong> The line under the cards is <code>aria-live=&quot;polite&quot;</code>: after a pick, screen readers hear where it was saved.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        From NURVUS&apos;s parts: <a href={ href('Components', 'OptionCard') }>OptionCard</a> with{ ' ' }
        <code>emphasis=&quot;outline&quot;</code>, and a <a href={ href('Components', 'ThemeSwatch') }>ThemeSwatch</a> in
        its <code>media</code>. Load the CSS of every theme a swatch draws. React:
      </T></p>
      <Example owner="Guide" code={ REACT } mode="static" lang="jsx" />
      <p className="gd-p"><T>Respawn, the same markup as plain DOM:</T></p>
      <Example owner="Guide" code={ RESPAWN } mode="static" lang="jsx" />
    </div>
  );
}
