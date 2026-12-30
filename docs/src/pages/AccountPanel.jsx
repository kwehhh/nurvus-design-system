import React from 'react';
import { Avatar, Button, Icon, Modal, OptionCard, Progress, Tag, TextField, ThemeSwatch } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';
import './AccountPanel.scss';

// From WordMe.sh's account panel. Its light theme choice is already Patterns › Choose a Theme.

const THEMES = [
  ['paper', 'Paper', 'Warm paper, one blue'],
  ['dopamine', 'Dopamine', 'Cream, peach and magenta'],
  ['newsprint', 'Newsprint', 'Black ink, a yellow highlighter'],
];
const IDS = THEMES.map(([id]) => id);

/**
 * A section: an icon and a heading, what goes at its right (a value, a tag), then what it holds. The ways out (Sign Out,
 * Password, Delete Account) have no heading: their button says it, so the section is named for screen readers only.
 */
function Section({ id, icon, title, aside, tone, label, children }) {
  return (
    <section className="ap-section" data-tone={ tone } aria-labelledby={ title ? `${id}-h` : undefined } aria-label={ title ? undefined : label }>
      { title ? (
        <div className="ap-head">
          <h3 className="ap-title" id={ `${id}-h` }><Icon name={ icon } />{ title }</h3>
          { aside }
        </div>
      ) : null }
      { children }
    </section>
  );
}

/**
 * The panel as WordMe.sh has it, from NURVUS's parts: who, what they use, how it looks, what's coming, then the ways out
 * (sign out, password, delete), each in its own section. Everything works but nothing is kept. `stage` freezes the
 * theme around it; `open` shows a form already open (for the light and dark pictures). With `onClose` it is the
 * inside of a Modal (the Modal is the dialog, named by the address), Close calls it, and the theme is the
 * Modal's (`theme`, `onTheme`).
 */
function AccountPanel({ id, stage, open = null, onClose, theme: modalTheme = null, onTheme }) {
  const [ownTheme, setOwnTheme] = React.useState(null);
  const theme = onTheme ? modalTheme : ownTheme;
  const setTheme = onTheme || setOwnTheme;
  const [listed, setListed] = React.useState(false);
  const [signedOut, setSignedOut] = React.useState(false);
  const [form, setForm] = React.useState(open);
  const [said, setSaid] = React.useState('');
  const [error, setError] = React.useState('');
  const close = () => { setForm(null); setError(''); };

  const changePassword = (e) => {
    e.preventDefault();
    const next = new FormData(e.currentTarget).get('new') || '';
    if (next.length < 8) { setError('Use at least 8 characters.'); return; }
    close();
    setSaid('Password changed. This device stays signed in; your other devices are signed out.');
  };

  const inside = (
    <>
      <header className="ap-header">
        <Avatar name="You" size="large" />
        <div className="ap-who">
          <div className="ap-email" id={ `${id}-who` }>you@example.com</div>
          <div className="ap-plan">Free plan</div>
        </div>
        <Button type="ghost" size="small" onClick={ onClose }>Close</Button>
      </header>

      <Section id={ `${id}-storage` } icon="folder" title="Storage" aside={ <span className="ap-value">38 MB of 100 MB used</span> }>
        <Progress percent={ 38 } label="Storage used" hideLabel valueText="38 MB of 100 MB" />
        <p className="ap-note">12 pictures · 40 notes. Pictures take nearly all the space.</p>
      </Section>

      <Section id={ `${id}-theme` } icon="palette" title="Light Theme">
        <div className="ap-themes" role="radiogroup" aria-labelledby={ `${id}-theme-h` }>
          <OptionCard emphasis="outline" name={ `${id}-theme` } value="surprise" media={ <ThemeSwatch theme={ IDS } /> }
            title="Surprise me" description="A different one each visit" checked={ theme === null } onChange={ () => setTheme(null) } />
          { THEMES.map(([t, name, hint]) => (
            <OptionCard key={ t } emphasis="outline" name={ `${id}-theme` } value={ t } media={ <ThemeSwatch theme={ t } /> }
              title={ name } description={ hint } checked={ theme === t } onChange={ setTheme } />
          )) }
        </div>
        <p className="ap-note" aria-live="polite">{ theme ? 'Saved with your account, so every device you sign in on uses it.' : 'Pick one to keep it. Dark mode always uses Outworld.' }</p>
      </Section>

      <Section id={ `${id}-plus` } icon="sparkles" title="Plus" aside={ <Tag tone="warning">Coming soon</Tag> }>
        <p className="ap-note ap-note--lead">More space for pictures. Paid plans aren&apos;t open yet.</p>
        <div className="ap-actions">
          { listed
            ? <p className="ap-note" role="status">You&apos;re on the list. We&apos;ll email you when Plus opens.</p>
            : <Button type="secondary" size="small" icon="mail" onClick={ () => setListed(true) }>Email Me When It Opens</Button> }
        </div>
      </Section>

      <Section id={ `${id}-out` } label="Sign Out">
        <div className="ap-actions">
          <Button type="secondary" size="small" icon="sign-out" onClick={ () => setSignedOut(true) }>Sign Out</Button>
          <p className="ap-note" role="status">{ signedOut ? 'Signed out (not really: this is an example).' : 'Your notes stay on the server; this device’s copy is removed.' }</p>
        </div>
      </Section>

      <Section id={ `${id}-password` } label="Password">
        { form === 'password' ? (
          <form className="ap-form" onSubmit={ changePassword } noValidate>
            <TextField label="Current password" type="password" name="current" autoComplete="current-password" size="small" />
            <TextField label="New password" type="password" name="new" autoComplete="new-password" size="small" hint="At least 8 characters" error={ error || undefined } />
            <div className="ap-actions">
              <Button type="ghost" size="small" htmlType="button" onClick={ close }>Keep It</Button>
              <Button type="primary" size="small" htmlType="submit">Change Password</Button>
            </div>
          </form>
        ) : (
          <div className="ap-actions">
            <Button type="secondary" size="small" icon="lock" onClick={ () => { setSaid(''); setForm('password'); } }>Change Password</Button>
            { said ? <p className="ap-note" role="status">{ said }</p> : null }
          </div>
        ) }
      </Section>

      <Section id={ `${id}-delete` } label="Delete Account" tone="danger">
        { form === 'delete' ? (
          <form className="ap-form" onSubmit={ (e) => { e.preventDefault(); close(); } } noValidate>
            <p className="ap-ask">Delete your account?</p>
            <p className="ap-note ap-note--lead">This deletes your account, every note and picture on the server, and the copy on this device. It can&apos;t be undone.</p>
            <TextField label="Your password, to confirm" type="password" name="confirm" autoComplete="current-password" size="small" />
            <div className="ap-actions">
              <Button type="ghost" size="small" htmlType="button" onClick={ close }>Keep My Account</Button>
              <Button type="danger" size="small" htmlType="submit">Delete My Account</Button>
            </div>
          </form>
        ) : (
          <div className="ap-actions">
            <Button type="ghost" tone="danger" size="small" icon="delete" onClick={ () => setForm('delete') }>Delete Account</Button>
          </div>
        ) }
      </Section>
    </>
  );
  if (onClose) return inside;
  return (
    <div className="ap-stage" data-theme={ stage || theme || undefined }>
      <div className="ap-panel" role="dialog" aria-labelledby={ `${id}-who` }>{ inside }</div>
    </div>
  );
}

/**
 * The panel as an app opens it: from a button, in a Modal (medium, 460 at most), named by the address.
 * It grows in from 60% of its size, 40% of its height lower, NURVUS's modal motion. A theme picked in it turns the
 * Modal.
 */
function OpenAccountPanel({ id }) {
  const [shown, setShown] = React.useState(false);
  const [theme, setTheme] = React.useState(null);
  const close = () => setShown(false);
  return (
    <>
      <Button type="secondary" icon="user" onClick={ () => setShown(true) }>Open the Panel</Button>
      <Modal visible={ shown } onClose={ close } aria-labelledby={ `${id}-who` } data-theme={ theme || undefined }>
        <AccountPanel id={ id } onClose={ close } theme={ theme } onTheme={ setTheme } />
      </Modal>
    </>
  );
}

const ORDER = [
  ['Who', 'Their picture or initial, their address, their plan; Close at the right', 'The first thing anyone checks: is this my account? The address names the panel for screen readers.'],
  ['What they use', 'Storage: the amount at the right of the heading, a bar, what takes the space', 'The number people come to the panel for. One line says what fills it, so they know what to remove.'],
  ['How it looks', 'Settings that are a taste: the theme', 'Safe to change and easy to change back, so it sits high (Choose a Theme).'],
  ['What’s coming', 'The next plan, a Coming soon tag, one action to be told', 'Below what they have, never above it: the panel is theirs first, a sale second.'],
  ['Ways out', 'Sign Out, then Password, then Delete Account, last and in red', 'From the one that loses nothing to the one that loses everything. The further down, the more it asks before it acts.'],
];

const MEASURES = [
  ['The panel', 'A Modal, medium: 460 wide at most; 16 in at every width', 'One column that reads top to bottom. On a phone the Modal takes the screen\u2019s width, 16 from each edge: a window keeps 16 there (Spacing › On a Phone).'],
  ['Between sections', 'A 1px border, 16 above and below', 'Each section is one subject. The same on a phone: a window keeps a desk’s numbers there. The border is the page’s own, so it never fights the content.'],
  ['A section’s heading', '16, 600, an icon 16 and 8 from it', 'Its name and its icon. A value about it (38 MB of 100 MB used) goes at the right of the same line, 14 muted. The ways out have none: their button says it.'],
  ['The theme cards', 'One across, 8 apart', 'OptionCard, outline, with a ThemeSwatch (Choose a Theme). A 460 panel is too narrow for two: the words would break.'],
  ['Inside a section', '8 apart', 'One group (Spacing, Same group): heading, bar, the words under it.'],
  ['Who', 'Avatar large (64), 12 to the address; the address 18 bold, one line, … when long', 'A long address shortens instead of running under Close. The plan under it, 14 muted.'],
  ['The words under an action', '14, muted', 'What happens if you press it, in one sentence, beside or under the button.'],
  ['Buttons', 'small (32), secondary; danger only inside the confirm', 'A panel of settings has no one main action: every button is the same weight until one is asked for.'],
];

const REACT = `import { Avatar, Button, Icon, Modal, Progress, Tag } from '@nurvus/ui';

function Section({ id, icon, title, aside, children }) {
  return (
    <section className="account-section" aria-labelledby={ id }>
      <div className="account-head">
        <h3 id={ id }><Icon name={ icon } />{ title }</h3>
        { aside }
      </div>
      { children }
    </section>
  );
}

// Opened from the person's picture: <AccountPanel open={ open } onClose={ () => setOpen(false) } … />
function AccountPanel({ user, used, limit, open, onClose, onSignOut }) {
  return (
    <Modal visible={ open } onClose={ onClose } aria-labelledby="account-who">
      <header className="account-header">
        <Avatar name={ user.name } src={ user.photo } size="large" />
        <div className="account-who">
          <div id="account-who">{ user.email }</div>
          <div>{ user.planName }</div>
        </div>
        <Button type="ghost" size="small" onClick={ onClose }>Close</Button>
      </header>
      <Section id="storage-h" icon="folder" title="Storage" aside={ <span>{ used } of { limit } used</span> }>
        <Progress percent={ user.usedPercent } label="Storage used" hideLabel />
      </Section>
      {/* Light Theme: Patterns › Choose a Theme */}
      <Section id="plus-h" icon="sparkles" title="Plus" aside={ <Tag tone="warning">Coming soon</Tag> }>
        <Button type="secondary" size="small" icon="mail">Email Me When It Opens</Button>
      </Section>
      <section className="account-section" aria-label="Sign Out">
        <Button type="secondary" size="small" icon="sign-out" onClick={ onSignOut }>Sign Out</Button>
      </section>
      {/* Password, then Delete Account (last, tone="danger"): each opens its form in place */}
    </Modal>
  );
}

/* .account-section { display: grid; gap: var(--space--8); padding: var(--space--16) 0; border-top: 1px solid var(--nv-border); }
   .account-head { display: flex; align-items: center; gap: var(--space--8); }
   .account-head > :last-child:not(h3) { margin-left: auto; } */`;

/** Patterns: a signed-in person's account panel, its sections in the order people need them. */
export default function AccountPanelPage() {
  return (
    <div className="dx-page gd ap">
      <h1 className="dx-page-title">{ t('Account Panel') }</h1>
      <p className="dx-lede"><T>
        Everything about a signed-in person&apos;s account in one panel, in the order they need it: who they are, what
        they use, how it looks, what&apos;s coming, then the ways out, from the one that loses nothing to the one that
        loses everything. From WordMe.sh&apos;s account panel.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>
        Everything works and nothing is kept: pick a theme and the panel turns into it, join the list, open Change
        Password or Delete Account and back out with Keep It. <strong>Open the Panel</strong> opens it as an app does, in
        a <a href={ href('Components', 'Modal') }>Modal</a>: it grows in from 60% of its size, starting 40% of its
        height lower, as every NURVUS Modal does. Under it, the same panel in the page, to read.
      </T></p>
      <div className="ap-open"><OpenAccountPanel id="ap-open" /></div>
      <AccountPanel id="ap-try" />

      <h2 className="gd-h2"><T>The Order, Top to Bottom</T></h2>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>{ tx('Section') }</th><th>{ tx('What it holds') }</th><th>{ tx('Why there') }</th></tr></thead>
          <tbody>
            { ORDER.map(([part, what, why]) => (
              <tr key={ part }><td><strong>{ tx(part) }</strong></td><td className="gd-value">{ tx(what) }</td><td className="gd-use">{ tx(why) }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2"><T>When to Use It</T></h2>
      <ul className="gd-list">
        <li><T><strong>An app with accounts and a handful of settings.</strong> Opened from the person&apos;s picture at the top right; one panel, no tabs, so nothing is hidden behind a click.</T></li>
        <li><T><strong>Up to six or seven sections.</strong> Each a subject with its own heading, so the panel can be scanned by its headings alone.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>Many settings.</strong> Past a screen and a half, make a settings page with a contents list (a Sidebar), and keep the panel for who, storage and Sign Out.</T></li>
        <li><T><strong>A team&apos;s settings.</strong> Members, billing and roles belong to the team, not to the person: their own page.</T></li>
        <li><T><strong>Anything that acts at once and can&apos;t be undone.</strong> Delete Account opens its own confirm in place, with the password; it never deletes on the first press.</T></li>
      </ul>

      <h2 className="gd-h2"><T>The Words in It</T></h2>
      <ul className="gd-list">
        <li><T><strong>Under each action, what happens.</strong> One sentence, muted: &ldquo;Your notes stay on the server; this device&apos;s copy is removed.&rdquo;</T></li>
        <li><T><strong>No three dots on a label.</strong> Change Password and Delete Account open a form in place, and say so with their words alone (<a href={ href('Patterns', 'Writing') }>Writing</a>); Sign Out acts at once (and asks only when something would be lost).</T></li>
        <li><T><strong>The confirm names what goes.</strong> &ldquo;Delete your account?&rdquo;, then Delete My Account and Keep My Account (<a href={ href('Patterns', 'Writing') }>Writing</a>).</T></li>
        <li><T><strong>After it, what happened and what didn&apos;t.</strong> &ldquo;Password changed. This device stays signed in; your other devices are signed out.&rdquo;</T></li>
        <li><T><strong>What isn&apos;t ready says so.</strong> A Coming soon tag on the heading, the plan in a sentence, and one way to be told.</T></li>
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
        The same panel on an Apollo White page and a Tokyo Neon one, with Delete Account open in the dark one. Each
        swatch keeps its own theme&apos;s colors; everything else follows the page.
      </T></p>
      <div className="ap-both">
        <figure className="ap-figure"><figcaption><T>Apollo White (light)</T></figcaption><AccountPanel id="ap-light" stage="apollo-white" /></figure>
        <figure className="ap-figure"><figcaption><T>Tokyo Neon (dark), Delete Account open</T></figcaption><AccountPanel id="ap-dark" stage="tokyo-neon" open="delete" /></figure>
      </div>

      <h2 className="gd-h2"><T>Keyboard and Screen Readers</T></h2>
      <ul className="gd-list">
        <li><T><strong>A dialog named by the address.</strong> <code>role=&quot;dialog&quot;</code> with <code>aria-labelledby</code> on the address; Escape and Close shut it, and focus goes back to the picture that opened it.</T></li>
        <li><T><strong>Each section named.</strong> <code>&lt;section aria-labelledby&gt;</code> on its heading, or <code>aria-label</code> where the button is the heading (Sign Out, Password, Delete Account), so screen readers can jump section to section and hear &ldquo;Storage, region&rdquo;.</T></li>
        <li><T><strong>The bar says its amount.</strong> Progress with its label hidden and the amount as its value: &ldquo;Storage used, 38 MB of 100 MB&rdquo;.</T></li>
        <li><T><strong>What happened is said.</strong> The line after an action is <code>role=&quot;status&quot;</code>; a field&apos;s error is tied to its field.</T></li>
        <li><T><strong>Passwords fill in.</strong> <code>autocomplete=&quot;current-password&quot;</code> and <code>&quot;new-password&quot;</code>, so a password manager offers the saved one and saves the new one.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        From NURVUS&apos;s parts: <a href={ href('Components', 'Avatar') }>Avatar</a>,{ ' ' }
        <a href={ href('Components', 'Progress') }>Progress</a>, <a href={ href('Components', 'Tag') }>Tag</a>,{ ' ' }
        <a href={ href('Components', 'Button') }>Button</a> and <a href={ href('Components', 'TextField') }>TextField</a>;
        the theme section is <a href={ href('Patterns', 'Choose a theme') }>Choose a Theme</a>. It opens in a{ ' ' }
        <a href={ href('Components', 'Modal') }>Modal</a> (medium, 460 at most) named by the address, at every width:
        on a phone the Modal takes the screen&apos;s width, 16 from each edge (or put it in a{ ' ' }
        <a href={ href('Components', 'Sheet') }>Sheet</a> there, rising from the foot). It has no <code>footer</code>: a
        panel of settings has no one action, so each form keeps its two buttons in its own section. React:
      </T></p>
      <Example owner="Guide" code={ REACT } mode="static" lang="jsx" />
    </div>
  );
}
