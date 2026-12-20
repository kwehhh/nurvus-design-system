import React from 'react';
import { Button, Callout, Checkbox, Link, SegmentedControl, Text, TextField } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import './Guides.scss';
import './Patterns.scss';
import './SignIn.scss';

// From WordMe.sh's sign-in page (John, 19 Dec 2026, of it: "do we have this sign in pattern on NURVUS? if not add it as
// well"). Its bar (Back, the logo centred) lined up with the card, and its alerts above Email, are that day's rounds on
// WordMe.sh. Under it, FieldRun's way: a sign-in link first, no card (John, 19 Dec 2026: "Also the login on Fieldrun is
// different, can you add that to the page as well?").

const NOTICE = 'You’re signed out. Your notes are kept in your account.';
const ERROR = 'Email or password is wrong.';

/** A link the docs keep on this page: an app's router would follow it. */
const stay = (path) => ({ href: path, onClick: (event) => event.preventDefault() });

/**
 * The sign-in page as WordMe.sh has it, from NURVUS's parts: a bar the card's width (Back, then the logo centred), then
 * the card: its title, a line under it, the alerts (the signed-out notice, this browser's notes, the error), Email,
 * Password, Forgot your password?, Sign In, and the way to a new account. Everything works and nothing is sent. Its
 * title is an h2 here (the docs page has its own h1); in an app it is the page's h1.
 */
function SignInPage({ id, stage, notice = false, onDismissNotice, notes = false, error = false, onSignIn, invite = false }) {
  const submit = (event) => { event.preventDefault(); if (onSignIn) onSignIn(); };
  return (
    <div className="si-stage" data-theme={ stage || undefined }>
      <div className="sign-in">
        <header className="sign-in-bar">
          <Button type="ghost" flush icon="arrow-left" className="sign-in-back" { ...stay('/') }>Back</Button>
          <a className="sign-in-logo" aria-label="Notebook, home" { ...stay('/') }>Notebook</a>
        </header>
        <section className="sign-in-card" aria-labelledby={ `${id}-title` }>
          <div className="sign-in-head">
            <Text as="h2" variant="title" id={ `${id}-title` }>Sign In</Text>
            <Text as="p" variant="body" tone="muted">Welcome back. Your notes are waiting.</Text>
          </div>
          <div className="sign-in-alerts">
            { notice ? <Callout tone="info" onDismiss={ onDismissNotice }>{ NOTICE }</Callout> : null }
            { notes ? (
              <Callout tone="warning" role="note">
                This browser still has 3 notes of <strong>you@example.com</strong>. Sign in to that account to keep syncing them.
              </Callout>
            ) : null }
            { error ? <Callout tone="danger">{ ERROR }</Callout> : null }
          </div>
          <form className="sign-in-form" onSubmit={ submit } noValidate>
            <TextField label="Email" type="email" autoComplete="email" size="large" required />
            <TextField label="Password" type="password" autoComplete="current-password" size="large" required />
            <Link className="sign-in-forgot" { ...stay('/forgot-password') }>Forgot your password?</Link>
            <Button type="primary" size="large" htmlType="submit" className="sign-in-submit">Sign In</Button>
          </form>
          <Text as="p" variant="caption" tone="muted" className="sign-in-switch">
            { invite ? 'New here? Notebook is invite only for now.' : <>New here? <Link { ...stay('/sign-up') }>Create an account</Link></> }
          </Text>
        </section>
      </div>
    </div>
  );
}

/** Try It: show each alert, alone or together, and either last line. Sign In shows the error. */
function TryIt() {
  const [notice, setNotice] = React.useState(true);
  const [notes, setNotes] = React.useState(true);
  const [error, setError] = React.useState(false);
  const [invite, setInvite] = React.useState(false);
  return (
    <>
      <div className="si-controls" role="group" aria-label="Show on the page">
        <Checkbox label="Signed-out notice" checked={ notice } onChange={ setNotice } />
        <Checkbox label="This browser’s notes" checked={ notes } onChange={ setNotes } />
        <Checkbox label="Wrong password" checked={ error } onChange={ setError } />
        <SegmentedControl
          size="small"
          label="New accounts"
          value={ invite ? 'invite' : 'open' }
          onChange={ (value) => setInvite(value === 'invite') }
          options={ [{ value: 'open', label: 'Open' }, { value: 'invite', label: 'Invite Only' }] }
        />
      </div>
      <SignInPage id="si-try" notice={ notice } onDismissNotice={ () => setNotice(false) } notes={ notes } error={ error } onSignIn={ () => setError(true) } invite={ invite } />
    </>
  );
}

const ORDER = [
  ['The bar', 'Back at the card’s left edge, the logo centred over the card', 'The way back and where you are, lined up with the card, not stuck in the window’s corners. Back goes to the home page; it comes first, where a back arrow is looked for.'],
  ['The title', 'Sign In, and one line under it', 'What the page is for. The line is warm and short: “Welcome back. Your notes are waiting.”'],
  ['The alerts', 'The signed-out notice, this browser’s notes, then the error', 'Everything the page has to say, in one place above the first field, where the eye starts: why you are here, what waits on this device, what went wrong. Nothing there, no room taken.'],
  ['The fields', 'Email, then Password (Show and Hide in it)', 'Labels above, large fields: a phone’s keyboard and a password manager both know them.'],
  ['The help', 'Forgot your password?, under Password', 'Next to the field it is about, before the button, so nobody presses Sign In just to find it.'],
  ['The action', 'Sign In, the card’s width', 'One primary button, the last thing in the form.'],
  ['The way to an account', 'New here? Create an account (or: invite only for now)', 'Last, for the few who came to the wrong door.'],
];

const MEASURES = [
  ['The bar', 'The card’s width (440 at most), Back 40 tall at its left edge, the logo centred; 16 above the card', 'Back is a flush ghost Button (arrow-left), so its arrow starts where the card does; three columns, the outer two alike, keep the logo centred. 16, not 24: the bar belongs to the card (John, 19 Dec 2026, of WordMe.sh’s: “bring the actions closer to login panel why are they so far away?”).'],
  ['The card', '440 wide at most; 24 in, 16 on a phone; 12 corners, a 1px edge, the surface colour', 'A Panel’s corners and edge. WordMe.sh’s own card is 28 in with 20 corners; NURVUS keeps its 24, 16 and 12.'],
  ['The title', 'The title type role (22 on a 28 line, 600) as the h1; the line under it 16 muted, 4 below', 'The page’s one heading, the size of a panel’s title. WordMe.sh’s is 28, 800.'],
  ['The alerts', 'Callouts at their one size, 14 on a 22 line, 8 apart; 24 under the title’s line, 16 above Email', 'One size for all three, so none reads louder by its type (John, 19 Dec 2026, of WordMe.sh’s: the notice was 14/20 and the error 16).'],
  ['The fields', 'TextField large (48), 16 apart', 'Big enough for a thumb; the same gap as the form’s other rows.'],
  ['Forgot your password?', '14 on a 20 line, 600, the accent; 8 under Password, 32 above Sign In', 'Close to its field, well apart from the button: 32 is twice the form’s 16 (John, 19 Dec 2026: “The gap between forget your password and sign in button is really small? … the gap should be 2x”).'],
  ['Sign In', 'Button primary large (48), the card’s width', 'The one thing to press.'],
  ['The way to an account', '14 on a 20 line (the caption type), muted, centred, its link 600; 16 under Sign In', 'A link in a sentence, not a second button, the size and weight of Forgot your password?, so the two read as the same kind of help (John, 19 Dec 2026: “the new here text looks too big”; it was 16, its link 400).'],
];

const REACT = `import React from 'react';
import { Button, Callout, Link, Text, TextField } from '@nurvus/ui';

// A link your app's router follows: here it only keeps the browser on this page.
const go = (path) => ({ href: path, onClick: (event) => event.preventDefault() });

const SignIn = () => {
  const [notice, setNotice] = React.useState('You’re signed out. Your notes are kept in your account.');
  const [error, setError] = React.useState(null);
  const signIn = (event) => {
    event.preventDefault();
    // Ask your server; a wrong email or password is said with the other alerts.
    setError('Email or password is wrong.');
  };
  return (
    <div className="sign-in">
      <header className="sign-in-bar">
        <Button type="ghost" flush icon="arrow-left" className="sign-in-back" { ...go('/') }>Back</Button>
        <a className="sign-in-logo" aria-label="Notebook, home" { ...go('/') }>Notebook</a>
      </header>
      <section className="sign-in-card" aria-labelledby="sign-in-title">
        <div className="sign-in-head">
          <Text as="h1" variant="title" id="sign-in-title">Sign In</Text>
          <Text as="p" variant="body" tone="muted">Welcome back. Your notes are waiting.</Text>
        </div>
        <div className="sign-in-alerts">
          { notice ? <Callout tone="info" onDismiss={ () => setNotice(null) }>{ notice }</Callout> : null }
          <Callout tone="warning" role="note">This browser still has 3 notes of <strong>you@example.com</strong>. Sign in to that account to keep syncing them.</Callout>
          { error ? <Callout tone="danger">{ error }</Callout> : null }
        </div>
        <form className="sign-in-form" onSubmit={ signIn } noValidate>
          <TextField label="Email" type="email" autoComplete="email" size="large" required />
          <TextField label="Password" type="password" autoComplete="current-password" size="large" required />
          <Link className="sign-in-forgot" { ...go('/forgot-password') }>Forgot your password?</Link>
          <Button type="primary" size="large" htmlType="submit" className="sign-in-submit">Sign In</Button>
        </form>
        <Text as="p" variant="caption" tone="muted" className="sign-in-switch">New here? <Link { ...go('/sign-up') }>Create an account</Link></Text>
      </section>
    </div>
  );
};

/* .sign-in { display: grid; justify-items: center; gap: var(--space--16); }
   .sign-in-bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--space--16); width: min(27.5rem, 100%); }
   .sign-in-back { justify-self: start; }
   .sign-in-logo { justify-self: center; }
   .sign-in-card { display: grid; gap: var(--space--16); box-sizing: border-box; width: min(27.5rem, 100%);
     padding: var(--space--24); border: 1px solid var(--nv-border); border-radius: var(--radius--12); background: var(--nv-surface); }
   @media (max-width: 30rem) { .sign-in-card { padding: var(--space--16); } }
   .sign-in-head { display: grid; gap: var(--space--4); margin-bottom: var(--space--8); }
   .sign-in-alerts { display: grid; gap: var(--space--8); }
   .sign-in-alerts:empty { display: none; }
   .sign-in-form { display: grid; gap: var(--space--16); }
   .sign-in-forgot { justify-self: start; margin-top: calc(-1 * var(--space--8)); font-size: 0.875rem; font-weight: 600; }
   .sign-in-submit { width: 100%; margin-top: var(--space--16); }
   .sign-in-switch { text-align: center; }
   .sign-in-switch a { font-weight: 600; } */
<SignIn />`;

const RESPAWN = `import { Button, Callout, Link, Text, TextField, spawn } from '@nurvus/ui/respawn';

// A link your app's router follows: here it only keeps the browser on this page.
const go = (path) => ({ href: path, onClick: (event) => event.preventDefault() });

const notice = Callout({ tone: 'info', onDismiss: () => notice.remove(), children: 'You’re signed out. Your notes are kept in your account.' });
const alerts = spawn({
  className: 'sign-in-alerts',
  children: [
    notice,
    Callout({ tone: 'warning', role: 'note', children: ['This browser still has 3 notes of ', spawn({ tag: 'strong', children: 'you@example.com' }), '. Sign in to that account to keep syncing them.'] }),
  ],
});
// Ask your server; a wrong email or password is said with the other alerts.
let error = null;
const signIn = (event) => {
  event.preventDefault();
  if (!error) alerts.append(error = Callout({ tone: 'danger', children: 'Email or password is wrong.' }));
};

document.getElementById('app').append(spawn({
  className: 'sign-in',
  children: [
    spawn({
      tag: 'header',
      className: 'sign-in-bar',
      children: [
        Button({ type: 'ghost', flush: true, icon: 'arrow-left', className: 'sign-in-back', ...go('/'), children: 'Back' }),
        spawn({ tag: 'a', className: 'sign-in-logo', 'aria-label': 'Notebook, home', ...go('/'), children: 'Notebook' }),
      ],
    }),
    spawn({
      tag: 'section',
      className: 'sign-in-card',
      'aria-labelledby': 'sign-in-title',
      children: [
        spawn({
          className: 'sign-in-head',
          children: [
            Text({ as: 'h1', variant: 'title', id: 'sign-in-title', children: 'Sign In' }),
            Text({ as: 'p', variant: 'body', tone: 'muted', children: 'Welcome back. Your notes are waiting.' }),
          ],
        }),
        alerts,
        spawn({
          tag: 'form',
          className: 'sign-in-form',
          noValidate: true,
          onSubmit: signIn,
          children: [
            TextField({ label: 'Email', type: 'email', autoComplete: 'email', size: 'large', required: true }),
            TextField({ label: 'Password', type: 'password', autoComplete: 'current-password', size: 'large', required: true }),
            Link({ className: 'sign-in-forgot', ...go('/forgot-password'), children: 'Forgot your password?' }),
            Button({ type: 'primary', size: 'large', htmlType: 'submit', className: 'sign-in-submit', children: 'Sign In' }),
          ],
        }),
        Text({ as: 'p', variant: 'caption', tone: 'muted', className: 'sign-in-switch', children: ['New here? ', Link({ ...go('/sign-up'), children: 'Create an account' })] }),
      ],
    }),
  ],
}));`;

/** Patterns: signing in, its alerts in one place above the first field. */
export default function SignInPattern() {
  return (
    <div className="dx-page gd si">
      <h1 className="dx-page-title">Sign In</h1>
      <p className="dx-lede">
        The page that lets someone back into their account: a bar with the logo and the way back, lined up with one
        card; in the card a title, every alert the page has in one place above the first field, Email, Password and one
        button. From WordMe.sh&apos;s sign-in page (John, 19 Dec 2026: &ldquo;do we have this sign in pattern on NURVUS?
        if not add it as well&rdquo;).
      </p>

      <h2 className="gd-h2">Try It</h2>
      <p className="gd-p">
        Show each alert, alone or together: they stack in one place, the notice first and the error last. Press{ ' ' }
        <strong>Sign In</strong> for the error, × to dismiss the notice, the eye to show the password. Nothing is sent,
        and the links stay on this page.
      </p>
      <TryIt />

      <h2 className="gd-h2">The Order, Top to Bottom</h2>
      <ol className="gd-list">
        { ORDER.map(([part, what, why]) => <li key={ part }><strong>{ part }:</strong> { what }. { why }</li>) }
      </ol>

      <h2 className="gd-h2">When to Use It</h2>
      <ul className="gd-list">
        <li><strong>An app with accounts, signed in with an email and a password.</strong> Its own page (/sign-in), so a link, the back button and a password manager all find it.</li>
        <li><strong>Anything to say before the first field.</strong> Why they are signed out, what this device still holds, what went wrong: one place for all of it.</li>
      </ul>

      <h2 className="gd-h2">When Not To</h2>
      <ul className="gd-list">
        <li><strong>A sign-in link by email, or a single sign-on button.</strong> Keep the card and the alerts; the fields become one field or one button.</li>
        <li><strong>A short question in the middle of a task.</strong> &ldquo;Sign in to save this&rdquo; can open the same card in a <a href={ href('Components', 'Modal') }>Modal</a>, so the task stays under it.</li>
        <li><strong>A message about one field.</strong> &ldquo;Use at least 8 characters&rdquo; goes under its field (TextField&apos;s hint or error), not in the alerts.</li>
      </ul>

      <h2 className="gd-h2">The Words in It</h2>
      <ul className="gd-list">
        <li><strong>The error says what to check, not who is wrong.</strong> &ldquo;Email or password is wrong.&rdquo; One sentence; it never says which of the two, so nobody learns whether an address has an account.</li>
        <li><strong>The notice says what happened and what is safe.</strong> &ldquo;You&apos;re signed out. Your notes are kept in your account.&rdquo; Or &ldquo;Your account and all its notes and pictures were deleted.&rdquo;</li>
        <li><strong>This browser&apos;s notes name the account they belong to.</strong> &ldquo;This browser still has 3 notes of you@example.com. Sign in to that account to keep syncing them.&rdquo;</li>
        <li><strong>The button and the title are Title Case; the links are sentences.</strong> Sign In; &ldquo;Forgot your password?&rdquo;, &ldquo;New here? Create an account&rdquo; (<a href={ href('Patterns', 'Writing') }>Writing</a>). WordMe.sh writes &ldquo;Sign in&rdquo;.</li>
        <li><strong>Closed to new accounts, it says so in the same place.</strong> &ldquo;New here? Notebook is invite only for now.&rdquo;, no link.</li>
      </ul>

      <h2 className="gd-h2">Measurements</h2>
      <ul className="gd-list">
        { MEASURES.map(([part, value, why]) => <li key={ part }><strong>{ part }:</strong> { value }. { why }</li>) }
      </ul>

      <h2 className="gd-h2">On a Phone</h2>
      <p className="gd-p">
        The same page at an iPhone&apos;s width (393): the bar and the card take the screen&apos;s width less 16 at each
        side, the card 16 in. The fields stay large and the button the card&apos;s width, so everything is a thumb&apos;s
        reach; the alerts wrap, never scroll.
      </p>
      <figure className="si-figure si-phone">
        <figcaption>393 wide, every alert shown</figcaption>
        <SignInPage id="si-phone" notice notes error />
      </figure>

      <h2 className="gd-h2">In a Light and a Dark Theme</h2>
      <p className="gd-p">
        Every alert at once on an Apollo White page and a Tokyo Neon one. Each alert is a Callout, so its colours are the
        theme&apos;s own.
      </p>
      <div className="si-both">
        <figure className="si-figure"><figcaption>Apollo White (light)</figcaption><SignInPage id="si-light" stage="apollo-white" notice notes error /></figure>
        <figure className="si-figure"><figcaption>Tokyo Neon (dark)</figcaption><SignInPage id="si-dark" stage="tokyo-neon" notice notes error /></figure>
      </div>

      <h2 className="gd-h2">Keyboard and Screen Readers</h2>
      <ul className="gd-list">
        <li><strong>Every field has its label.</strong> A real <code>&lt;label&gt;</code> above each; <code>autocomplete=&quot;email&quot;</code> and <code>&quot;current-password&quot;</code>, so a password manager fills both. Password&apos;s Show and Hide is a button named for what it does.</li>
        <li><strong>Each alert is said as it should be.</strong> The error is <code>role=&quot;alert&quot;</code>: said at once when it appears, without moving focus. The notice is <code>role=&quot;status&quot;</code>, said politely; this browser&apos;s notes are <code>role=&quot;note&quot;</code>, a standing note rather than news.</li>
        <li><strong>Tab goes in reading order.</strong> Back, the logo, the notice&apos;s ×, Email, Password, Show, Forgot your password?, Sign In, Create an account. In an app, Email takes focus when the page opens (<code>autoFocus</code>).</li>
        <li><strong>Enter in either field signs in.</strong> One form, one submit button; <code>noValidate</code>, so the page&apos;s own error speaks, not the browser&apos;s bubble.</li>
        <li><strong>The card is named by its title.</strong> A <code>&lt;section aria-labelledby&gt;</code> on Sign In, inside the app&apos;s <code>&lt;main&gt;</code>.</li>
      </ul>

      <h2 className="gd-h2">How to Build It</h2>
      <p className="gd-p">
        From NURVUS&apos;s parts: <a href={ href('Components', 'Callout') }>Callout</a> for every alert,{ ' ' }
        <a href={ href('Components', 'TextField') }>TextField</a>, <a href={ href('Components', 'Button') }>Button</a>{ ' ' }
        (Back is a link drawn as a ghost button: it takes Space as a button does),{ ' ' }
        <a href={ href('Components', 'Link') }>Link</a> and{ ' ' }
        <a href={ href('Components', 'Text') }>Text</a>. In React or in Respawn, the same markup:
      </p>
      <Example owner="Guide" code={ REACT } respawn={ RESPAWN } codeOpen />
    </div>
  );
}
