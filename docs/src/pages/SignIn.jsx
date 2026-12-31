import React from 'react';
import { Button, Callout, Checkbox, Divider, Link, SegmentedControl, Text, TextField } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';
import './SignIn.scss';

// From WordMe.sh's sign-in page. Its bar (Back, the logo centred) lines up with the card, and its alerts sit above
// Email, as on WordMe.sh. Under it, FieldRun's way: a sign-in link first, no card.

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
      <div className="si-controls" role="group" aria-label={ tx('Show on the page') }>
        <Checkbox label={ tx('Signed-out notice') } checked={ notice } onChange={ setNotice } />
        <Checkbox label={ tx('This browser’s notes') } checked={ notes } onChange={ setNotes } />
        <Checkbox label={ tx('Wrong password') } checked={ error } onChange={ setError } />
        <SegmentedControl
          size="small"
          label={ tx('New accounts') }
          value={ invite ? 'invite' : 'open' }
          onChange={ (value) => setInvite(value === 'invite') }
          options={ [{ value: 'open', label: tx('Open') }, { value: 'invite', label: tx('Invite Only') }] }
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
  ['The bar', 'The card’s width (440 at most), Back 40 tall at its left edge, the logo centred; 8 above the card', 'Back is a flush ghost Button (arrow-left), so its arrow starts where the card does; three columns, the outer two alike, keep the logo centred. 8: the bar belongs to the card, and Back is 40 tall with its word in the middle, so the word itself sits 20 over the card.'],
  ['The card', '440 wide at most; 24 in, 8 on a phone; 12 corners, a 1px edge, the surface colour', 'A Panel’s corners and edge. WordMe.sh’s own card is 28 in with 20 corners; NURVUS keeps its 24 and 12, and a phone’s 8 (Spacing › On a Phone).'],
  ['The title', 'The title type role (22 on a 28 line, 600) as the h1; the line under it 16 muted, 4 below', 'The page’s one heading, a section heading’s size. WordMe.sh’s is 28, 800.'],
  ['The alerts', 'Callouts at their one size, 14 on a 22 line, 8 apart; 24 under the title’s line, 16 above Email (16 and 8 on a phone)', 'One size for all three, so none reads louder by its type.'],
  ['The fields', 'TextField large (48), 16 apart; 8 on a phone', 'Big enough for a thumb; the same gap as the form’s other rows. In a card a phone keeps 8 where a desk keeps 16 (Spacing › On a Phone).'],
  ['Forgot your password?', '14 on a 20 line, 600, the accent; 8 under Password, 32 above Sign In (16 on a phone)', 'Close to its field, well apart from the button: twice the form’s gap, 16 on a desk and 8 on a phone.'],
  ['Sign In', 'Button primary large (48), the card’s width', 'The one thing to press.'],
  ['The way to an account', '14 on a 20 line (the caption type), muted, centred, its link 600; 16 under Sign In, 8 on a phone', 'A link in a sentence, not a second button, the size and weight of Forgot your password?, so the two read as the same kind of help.'],
];

// Another way: FieldRun's sign-in. Its layout, rebuilt from NURVUS's parts: no card, a sign-in link first, the code from
// the email, the password behind "or".

// The commonest slips in a big mail provider's name, and the right one: only these, so a company's own domain is
// never "corrected".
const SLIPS = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com' };
const fixOf = (address) => {
  const at = address.trim().lastIndexOf('@');
  const right = at > 0 ? SLIPS[address.trim().slice(at + 1).toLowerCase()] : null;
  return right ? `${address.trim().slice(0, at)}@${right}` : null;
};

// Each door's own field, where focus goes when the door opens (the button pressed is gone by then).
const FIELD = { link: 'input[type="email"]', code: 'input[autocomplete="one-time-code"]', password: 'input[autocomplete="current-password"]' };
const LINK_ERROR = 'That code is wrong or has expired.';

/**
 * FieldRun's sign-in, from NURVUS's parts: a top row (Back, the logo centred), Welcome Back, Email, then one of three
 * doors: 'link' (the default: Email Me a Sign-In Link), 'code' (after it is "sent": the code from the email) or
 * 'password'; under "or" the other door; under a line the way to an account. Nothing is sent. Its title is an h2 here
 * (the docs page has its own h1). “6‑digit” holds a hyphen that never breaks (U+2011): a phone's line never ends on
 * “6-”.
 */
function LinkFirstPage({ stage, initialEmail = '' }) {
  const [step, setStep] = React.useState('link');
  const [email, setEmail] = React.useState(initialEmail);
  const [sentTo, setSentTo] = React.useState('');
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState(null);
  const page = React.useRef(null);
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (!opened.current) { opened.current = true; return; }
    page.current.querySelector(FIELD[step]).focus();
  }, [step]);
  const open = (next) => { setError(null); setCode(''); setStep(next); };
  const fix = step === 'code' ? null : fixOf(email);
  const ready = /^\d{6}$/.test(code.replace(/\s/g, ''));
  const submit = (event) => {
    event.preventDefault();
    if (step === 'link' && email.trim()) { setSentTo(email.trim()); open('code'); }
    if (step === 'code' && ready) setError(LINK_ERROR);
    if (step === 'password') setError(ERROR);
  };
  const typeEmail = (value) => { setEmail(value); if (step === 'code') open('link'); };
  const take = () => { setEmail(fix); page.current.querySelector(FIELD.link).focus(); };
  const again = () => { setError(null); setCode(''); page.current.querySelector(FIELD.code).focus(); };
  const otherDoor = () => {
    if (step !== 'password') open('password');
    else if (email.trim()) { setSentTo(email.trim()); open('code'); }
    else open('link');
  };
  return (
    <div className="si-stage" data-theme={ stage || undefined }>
      <div className="sign-in-link" ref={ page }>
        <header className="sign-in-link-bar">
          <Button type="ghost" icon="chevron-left" aria-label="Go back" className="sign-in-link-back" { ...stay('/') } />
          <a className="sign-in-logo" aria-label="Notebook, home" { ...stay('/') }>Notebook</a>
        </header>
        <Text as="h2" variant="title" className="sign-in-link-title">Welcome Back</Text>
        <form className="sign-in-link-form" onSubmit={ submit } noValidate>
          <div className="sign-in-link-fields">
            <TextField label="Email" type="email" autoComplete="email" size="large" placeholder="you@example.com" value={ email } onChange={ (event) => typeEmail(event.target.value) } />
            { fix ? <Button type="ghost" tone="accent" flush htmlType="button" className="sign-in-link-fix" onClick={ take }>{ `Did You Mean ${fix}?` }</Button> : null }
            { step === 'code' ? <Text as="p" variant="body" tone="muted" className="sign-in-link-sent">{ `Check ${sentTo}. Tap the button in the email, or type its 6‑digit code here.` }</Text> : null }
            { step === 'code' ? <TextField label="Code from the email" inputMode="numeric" autoComplete="one-time-code" placeholder="123 456" maxLength={ 7 } size="large" value={ code } onChange={ (event) => setCode(event.target.value) } /> : null }
            { step === 'password' ? (
              <div className="sign-in-link-password">
                <TextField label="Password" type="password" autoComplete="current-password" size="large" />
                <Link className="sign-in-link-forgot" { ...stay('/forgot-password') }>Forgot Your Password?</Link>
              </div>
            ) : null }
            { error ? <Callout tone="danger">{ error }</Callout> : null }
          </div>
          <div className="sign-in-link-actions">
            <Button type="primary" size="large" htmlType="submit" disabled={ step === 'link' ? !email.trim() : step === 'code' ? !ready : false }>
              { step === 'link' ? 'Email Me a Sign-In Link' : 'Sign In' }
            </Button>
            { step === 'link' ? <Text as="p" variant="caption" tone="muted" className="sign-in-link-note">No password needed: we email a link and a 6‑digit code.</Text> : null }
            { step === 'code' ? <Button type="ghost" htmlType="button" onClick={ again }>Send It Again</Button> : null }
            { step === 'code' ? <Button type="ghost" htmlType="button" onClick={ () => open('link') }>Wrong Address? Change It</Button> : null }
          </div>
        </form>
        <Divider spacing={ 16 } label="or" labelAlign="center" />
        <Button type="secondary" size="large" onClick={ otherDoor }>{ step === 'password' ? 'Email Me a Sign-In Link' : 'Use My Password' }</Button>
        <Divider spacing={ 16 } />
        <Text as="p" variant="caption" tone="muted" className="sign-in-link-row">New here? <Link { ...stay('/sign-up') }>Create an Account</Link></Text>
        <Text as="p" variant="caption" className="sign-in-link-row"><Link { ...stay('/') }>See How Notebook Works</Link></Text>
      </div>
    </div>
  );
}

const LINK_DIFFERS = [
  ['A link first', 'Email Me a Sign-In Link is the door that opens first: no password to remember, which is what someone sent a job by email needs. The password is still there, behind “or”.'],
  ['The code too', 'The email holds a link and a 6-digit code: the link for the phone that has the email, the code for an email read on another device. Type it where you are.'],
  ['No card', 'The page is the card: one column 480 wide at most, centred, on the page’s own colour. Nothing to line up with but the page.'],
  ['Back and a centred logo', 'Back is an icon alone (named “Go back”) at the left, the logo in the middle, an empty 44 at the right that keeps it there.'],
  ['Forgot Your Password? on the Password line', 'At the right end of its label, where you look when stuck; it takes no row of its own.'],
  ['The other door under “or”', 'A secondary button the page’s width: Use My Password, or, from the password, Email Me a Sign-In Link. One primary per view, the other way in beside it, in the same place on every door, so nothing jumps.'],
  ['Sign-up apart, under a line', 'New here? Create an Account, then See How Notebook Works, each in a row 44 tall, at the left: a different job for different people.'],
  ['Did You Mean …?', 'A slip in a big mail provider’s name is the commonest wrong address: a ghost button in the accent under Email puts the right one in before anything is sent.'],
  ['Title Case links', 'FieldRun writes its links in Title Case, as buttons are: “Forgot Your Password?”, “Create an Account”. The card above keeps them sentences (Writing).'],
];

const LINK_MEASURES = [
  ['The page', '480 wide at most, centred; no edge, no fill but the page’s; on a phone the screen less 16 at each side', 'FieldRun’s public pages’ reading width.'],
  ['The top row', '44 tall, in three columns (44, the rest, 44); Back an icon-only ghost Button (40 square, chevron-left), pulled 12 left so its icon’s box starts at the page’s edge; the logo centred', 'The empty 44 at the right balances Back, so the logo stays in the middle.'],
  ['The title', 'The title type role (22 on a 28 line, 600), centred; 24 above and below', 'The page’s one heading, at a section heading’s size, as the card has it.'],
  ['The fields', 'TextField large (48), 16 apart, 8 on a phone; Did You Mean, the code’s line and the error in the same gap', 'One rhythm for everything about the address.'],
  ['Forgot Your Password?', '14 on a 20 line, 600, the accent, on the Password label’s line at its right end', 'The label’s own line and size, so the row reads as one.'],
  ['The buttons', '24 under the last field, 8 apart; the primary large (48), the ghosts medium (40), all the page’s width; the note under the link button 14 muted, centred', 'What the door does, a step apart from what you type.'],
  ['The other door', 'A Divider “or” (16 above and below, 8 on a phone; 14, 500, muted, centred), then Button secondary large (48), the page’s width', 'As big as the primary, quieter.'],
  ['The way to an account', 'A Divider (16 above and below, 8 on a phone), then two rows 44 tall (12 above and below a 20 line); 14, the words muted, the links 600, at the left', 'A finger’s 44 each, so one link’s reach never runs into the next.'],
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

/* .sign-in { display: grid; justify-items: center; gap: var(--space--8); }
   .sign-in-bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--space--16); width: min(27.5rem, 100%); }
   .sign-in-back { justify-self: start; }
   .sign-in-logo { justify-self: center; }
   .sign-in-card { display: grid; gap: var(--space--16); box-sizing: border-box; width: min(27.5rem, 100%);
     padding: var(--space--24); border: 1px solid var(--nv-border); border-radius: var(--radius--12); background: var(--nv-surface); }
   .sign-in-head { display: grid; gap: var(--space--4); margin-bottom: var(--space--8); }
   .sign-in-alerts { display: grid; gap: var(--space--8); }
   .sign-in-alerts:empty { display: none; }
   .sign-in-form { display: grid; gap: var(--space--16); }
   .sign-in-forgot { justify-self: start; margin-top: calc(-1 * var(--space--8)); font-size: 0.875rem; font-weight: 600; }
   .sign-in-submit { width: 100%; margin-top: var(--space--16); }
   .sign-in-switch { text-align: center; }
   .sign-in-switch a { font-weight: 600; }
   @media (max-width: 30rem) {   (in a card a phone keeps 8 where a desk keeps 16)
     .sign-in-card { gap: var(--space--8); padding: var(--space--8); }
     .sign-in-form { gap: var(--space--8); }
     .sign-in-forgot { margin-top: 0; }
     .sign-in-submit { margin-top: var(--space--8); }
   } */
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

const REACT_LINK = `import React from 'react';
import { Button, Callout, Divider, Link, Text, TextField } from '@nurvus/ui';

// A link your app's router follows: here it only keeps the browser on this page.
const go = (path) => ({ href: path, onClick: (event) => event.preventDefault() });

// The commonest slips in a big mail provider's name, and the right one: only these, so a company's own domain is
// never "corrected".
const SLIPS = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com' };
const fixOf = (address) => {
  const at = address.trim().lastIndexOf('@');
  const right = at > 0 ? SLIPS[address.trim().slice(at + 1).toLowerCase()] : null;
  return right ? \`\${address.trim().slice(0, at)}@\${right}\` : null;
};

// Each door's own field, where focus goes when the door opens (the button pressed is gone by then).
const FIELD = { link: 'input[type="email"]', code: 'input[autocomplete="one-time-code"]', password: 'input[autocomplete="current-password"]' };

// “6‑digit” holds a hyphen that never breaks (U+2011), so a phone's line never ends on “6-”.
// Three doors, Email always on top: 'link' (the default), 'code' (after the link is sent), 'password'.
const SignInLinkFirst = () => {
  const [step, setStep] = React.useState('link');
  const [email, setEmail] = React.useState('');
  const [sentTo, setSentTo] = React.useState('');
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState(null);
  const page = React.useRef(null);
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (!opened.current) { opened.current = true; return; }
    page.current.querySelector(FIELD[step]).focus();
  }, [step]);
  const open = (next) => { setError(null); setCode(''); setStep(next); };
  const fix = step === 'code' ? null : fixOf(email);
  const ready = /^\\d{6}$/.test(code.replace(/\\s/g, ''));
  // Ask your server. Here the link "goes" and the code door opens; the others say what went wrong, under the fields.
  const submit = (event) => {
    event.preventDefault();
    if (step === 'link' && email.trim()) { setSentTo(email.trim()); open('code'); }
    if (step === 'code' && ready) setError('That code is wrong or has expired.');
    if (step === 'password') setError('Email or password is wrong.');
  };
  // A code belongs to the address it went to: a new address, the link door again.
  const typeEmail = (value) => { setEmail(value); if (step === 'code') open('link'); };
  const take = () => { setEmail(fix); page.current.querySelector(FIELD.link).focus(); };
  const again = () => { setError(null); setCode(''); page.current.querySelector(FIELD.code).focus(); };
  // From the password with an address typed, the link goes at once.
  const otherDoor = () => {
    if (step !== 'password') open('password');
    else if (email.trim()) { setSentTo(email.trim()); open('code'); }
    else open('link');
  };
  return (
    <div className="sign-in-link" ref={ page }>
      <header className="sign-in-link-bar">
        <Button type="ghost" icon="chevron-left" aria-label="Go back" className="sign-in-link-back" { ...go('/') } />
        <a className="sign-in-logo" aria-label="Notebook, home" { ...go('/') }>Notebook</a>
      </header>
      <Text as="h1" variant="title" className="sign-in-link-title">Welcome Back</Text>
      <form className="sign-in-link-form" onSubmit={ submit } noValidate>
        <div className="sign-in-link-fields">
          <TextField label="Email" type="email" autoComplete="email" size="large" placeholder="you@example.com" value={ email } onChange={ (event) => typeEmail(event.target.value) } />
          { fix ? <Button type="ghost" tone="accent" flush htmlType="button" className="sign-in-link-fix" onClick={ take }>{ \`Did You Mean \${fix}?\` }</Button> : null }
          { step === 'code' ? <Text as="p" variant="body" tone="muted" className="sign-in-link-sent">{ \`Check \${sentTo}. Tap the button in the email, or type its 6‑digit code here.\` }</Text> : null }
          { step === 'code' ? <TextField label="Code from the email" inputMode="numeric" autoComplete="one-time-code" placeholder="123 456" maxLength={ 7 } size="large" value={ code } onChange={ (event) => setCode(event.target.value) } /> : null }
          { step === 'password' ? (
            <div className="sign-in-link-password">
              <TextField label="Password" type="password" autoComplete="current-password" size="large" />
              <Link className="sign-in-link-forgot" { ...go('/forgot-password') }>Forgot Your Password?</Link>
            </div>
          ) : null }
          { error ? <Callout tone="danger">{ error }</Callout> : null }
        </div>
        <div className="sign-in-link-actions">
          <Button type="primary" size="large" htmlType="submit" disabled={ step === 'link' ? !email.trim() : step === 'code' ? !ready : false }>
            { step === 'link' ? 'Email Me a Sign-In Link' : 'Sign In' }
          </Button>
          { step === 'link' ? <Text as="p" variant="caption" tone="muted" className="sign-in-link-note">No password needed: we email a link and a 6‑digit code.</Text> : null }
          { step === 'code' ? <Button type="ghost" htmlType="button" onClick={ again }>Send It Again</Button> : null }
          { step === 'code' ? <Button type="ghost" htmlType="button" onClick={ () => open('link') }>Wrong Address? Change It</Button> : null }
        </div>
      </form>
      <Divider spacing={ 16 } label="or" labelAlign="center" />
      <Button type="secondary" size="large" onClick={ otherDoor }>{ step === 'password' ? 'Email Me a Sign-In Link' : 'Use My Password' }</Button>
      <Divider spacing={ 16 } />
      <Text as="p" variant="caption" tone="muted" className="sign-in-link-row">New here? <Link { ...go('/sign-up') }>Create an Account</Link></Text>
      <Text as="p" variant="caption" className="sign-in-link-row"><Link { ...go('/') }>See How Notebook Works</Link></Text>
    </div>
  );
};

/* .sign-in-link { display: grid; box-sizing: border-box; width: min(30rem, 100%); margin: 0 auto; }
   .sign-in-link-bar { display: grid; grid-template-columns: 2.75rem 1fr 2.75rem; align-items: center; min-height: 2.75rem; }
   .sign-in-link-bar .sign-in-logo { grid-column: 2; justify-self: center; }   (.sign-in-logo: the card's, above)
   .sign-in-link-back { justify-self: start; margin-left: calc(-1 * var(--space--12)); }
   .sign-in-link-title { padding: var(--space--24) 0; text-align: center; }
   .sign-in-link-form { display: grid; gap: var(--space--24); }
   .sign-in-link-fields { display: grid; gap: var(--space--16); }
   @media (max-width: 30rem) {   (between stacked blocks a phone keeps 8 where a desk keeps 16)
     .sign-in-link-fields { gap: var(--space--8); }
     .sign-in-link > .nurvus.divider[data-spacing] { margin-block: var(--space--8); }
   }
   .sign-in-link-fix { justify-self: start; }
   .sign-in-link-sent { overflow-wrap: anywhere; }
   .sign-in-link-password { position: relative; display: grid; }
   .sign-in-link-forgot { position: absolute; top: 0; right: 0; font-size: 0.875rem; font-weight: 600; line-height: 1.25rem; }
   .sign-in-link-actions { display: grid; gap: var(--space--8); }
   .sign-in-link-note { text-align: center; text-wrap: balance; }
   .sign-in-link-row { padding: var(--space--12) 0; }
   .sign-in-link-row a { font-weight: 600; } */
<SignInLinkFirst />`;

const RESPAWN_LINK = `import { Button, Callout, Divider, Link, Text, TextField, spawn } from '@nurvus/ui/respawn';

// A link your app's router follows: here it only keeps the browser on this page.
const go = (path) => ({ href: path, onClick: (event) => event.preventDefault() });

// The commonest slips in a big mail provider's name, and the right one: only these, so a company's own domain is
// never "corrected".
const SLIPS = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com' };
const fixOf = (address) => {
  const at = address.trim().lastIndexOf('@');
  const right = at > 0 ? SLIPS[address.trim().slice(at + 1).toLowerCase()] : null;
  return right ? \`\${address.trim().slice(0, at)}@\${right}\` : null;
};

// Each door's own field, where focus goes when the door opens (the button pressed is gone by then).
const FIELD = { link: 'input[type="email"]', code: 'input[autocomplete="one-time-code"]', password: 'input[autocomplete="current-password"]' };

// “6‑digit” holds a hyphen that never breaks (U+2011), so a phone's line never ends on “6-”.
// Three doors, Email always on top: 'link' (the default), 'code' (after the link is sent), 'password'. A new door
// draws what is under Email again; Email stays, so what is typed in it, and its focus, stay too.
let step = 'link';
let sentTo = '';
let fix = null; let error = null; let codeField = null; let primary = null;
const email = TextField({ label: 'Email', type: 'email', autoComplete: 'email', size: 'large', placeholder: 'you@example.com', onInput: () => typed() });
const address = () => email.querySelector('input').value.trim();
const fields = spawn({ className: 'sign-in-link-fields', children: email });
const actions = spawn({ className: 'sign-in-link-actions' });
let other = Button({ type: 'secondary', size: 'large', onClick: () => otherDoor(), children: 'Use My Password' });

const fixButton = () => {
  const right = step === 'code' ? null : fixOf(email.querySelector('input').value);
  if (!right) return null;
  const take = () => { email.querySelector('input').value = right; typed(); email.querySelector('input').focus(); };
  return Button({ type: 'ghost', tone: 'accent', flush: true, htmlType: 'button', className: 'sign-in-link-fix', onClick: take, children: \`Did You Mean \${right}?\` });
};
const ready = () => /^\\d{6}$/.test(codeField.querySelector('input').value.replace(/\\s/g, ''));
const say = (words) => { if (error) error.remove(); error = Callout({ tone: 'danger', children: words }); fields.append(error); };

const draw = () => {
  while (email.nextSibling) email.nextSibling.remove();
  fix = fixButton(); error = null;
  codeField = step === 'code' ? TextField({ label: 'Code from the email', inputMode: 'numeric', autoComplete: 'one-time-code', placeholder: '123 456', maxLength: 7, size: 'large', onInput: () => { primary = primary.update({ disabled: !ready() }); } }) : null;
  email.after(...[
    fix,
    step === 'code' ? Text({ as: 'p', variant: 'body', tone: 'muted', className: 'sign-in-link-sent', children: \`Check \${sentTo}. Tap the button in the email, or type its 6‑digit code here.\` }) : null,
    codeField,
    step === 'password' ? spawn({
      className: 'sign-in-link-password',
      children: [
        TextField({ label: 'Password', type: 'password', autoComplete: 'current-password', size: 'large' }),
        Link({ className: 'sign-in-link-forgot', ...go('/forgot-password'), children: 'Forgot Your Password?' }),
      ],
    }) : null,
  ].filter(Boolean));
  primary = Button({ type: 'primary', size: 'large', htmlType: 'submit', disabled: step === 'link' ? !address() : step === 'code', children: step === 'link' ? 'Email Me a Sign-In Link' : 'Sign In' });
  actions.replaceChildren(...[
    primary,
    step === 'link' ? Text({ as: 'p', variant: 'caption', tone: 'muted', className: 'sign-in-link-note', children: 'No password needed: we email a link and a 6‑digit code.' }) : null,
    step === 'code' ? Button({ type: 'ghost', htmlType: 'button', onClick: () => open('code'), children: 'Send It Again' }) : null,
    step === 'code' ? Button({ type: 'ghost', htmlType: 'button', onClick: () => open('link'), children: 'Wrong Address? Change It' }) : null,
  ].filter(Boolean));
  other = other.update({ children: step === 'password' ? 'Email Me a Sign-In Link' : 'Use My Password' });
};
const open = (next) => { step = next; draw(); page.querySelector(FIELD[step]).focus(); };
// Typing in Email: only Did You Mean and the link button change, so the fields under it keep what is typed in them.
// A code belongs to the address it went to: a new address, the link door again.
const typed = () => {
  if (step === 'code') { open('link'); return; }
  const next = fixButton();
  if (fix) fix.remove();
  fix = next;
  if (fix) email.after(fix);
  if (step === 'link') primary = primary.update({ disabled: !address() });
};
// From the password with an address typed, the link goes at once.
const otherDoor = () => {
  if (step !== 'password') open('password');
  else if (address()) { sentTo = address(); open('code'); }
  else open('link');
};
// Ask your server. Here the link "goes" and the code door opens; the others say what went wrong, under the fields.
const submit = (event) => {
  event.preventDefault();
  if (step === 'link' && address()) { sentTo = address(); open('code'); }
  else if (step === 'code' && ready()) say('That code is wrong or has expired.');
  else if (step === 'password') say('Email or password is wrong.');
};

const page = spawn({
  className: 'sign-in-link',
  children: [
    spawn({
      tag: 'header',
      className: 'sign-in-link-bar',
      children: [
        Button({ type: 'ghost', icon: 'chevron-left', 'aria-label': 'Go back', className: 'sign-in-link-back', ...go('/') }),
        spawn({ tag: 'a', className: 'sign-in-logo', 'aria-label': 'Notebook, home', ...go('/'), children: 'Notebook' }),
      ],
    }),
    Text({ as: 'h1', variant: 'title', className: 'sign-in-link-title', children: 'Welcome Back' }),
    spawn({ tag: 'form', className: 'sign-in-link-form', noValidate: true, onSubmit: submit, children: [fields, actions] }),
    Divider({ spacing: 16, label: 'or', labelAlign: 'center' }),
    other,
    Divider({ spacing: 16 }),
    Text({ as: 'p', variant: 'caption', tone: 'muted', className: 'sign-in-link-row', children: ['New here? ', Link({ ...go('/sign-up'), children: 'Create an Account' })] }),
    Text({ as: 'p', variant: 'caption', className: 'sign-in-link-row', children: Link({ ...go('/'), children: 'See How Notebook Works' }) }),
  ],
});
draw();
document.getElementById('app').append(page);`;

/** Patterns: signing in, its alerts in one place above the first field. */
export default function SignInPattern() {
  return (
    <div className="dx-page gd si">
      <h1 className="dx-page-title">{ t('Sign In') }</h1>
      <p className="dx-lede"><T>
        The page that lets someone back into their account: a bar with the logo and the way back, lined up with one
        card; in the card a title, every alert the page has in one place above the first field, Email, Password and one
        button. From WordMe.sh&apos;s sign-in page.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>
        Show each alert, alone or together: they stack in one place, the notice first and the error last. Press{ ' ' }
        <strong>Sign In</strong> for the error, × to dismiss the notice, the eye to show the password. Nothing is sent,
        and the links stay on this page.
      </T></p>
      <TryIt />

      <h2 className="gd-h2"><T>The Order, Top to Bottom</T></h2>
      <ol className="gd-list">
        { ORDER.map(([part, what, why]) => <li key={ part }><T><strong>{ part }:</strong> { what }. { why }</T></li>) }
      </ol>

      <h2 className="gd-h2"><T>When to Use It</T></h2>
      <ul className="gd-list">
        <li><T><strong>An app with accounts, signed in with an email and a password.</strong> Its own page (/sign-in), so a link, the back button and a password manager all find it.</T></li>
        <li><T><strong>Anything to say before the first field.</strong> Why they are signed out, what this device still holds, what went wrong: one place for all of it.</T></li>
      </ul>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>A sign-in link by email first.</strong> FieldRun&apos;s way, at the end of this page (Another Way): no card, the link first, the password behind &ldquo;or&rdquo;.</T></li>
        <li><T><strong>A single sign-on button.</strong> Keep the card and the alerts; the fields become one button.</T></li>
        <li><T><strong>A short question in the middle of a task.</strong> &ldquo;Sign in to save this&rdquo; can open the same card in a <a href={ href('Components', 'Modal') }>Modal</a>, so the task stays under it.</T></li>
        <li><T><strong>A message about one field.</strong> &ldquo;Use at least 8 characters&rdquo; goes under its field (TextField&apos;s hint or error), not in the alerts.</T></li>
      </ul>

      <h2 className="gd-h2"><T>The Words in It</T></h2>
      <ul className="gd-list">
        <li><T><strong>The error says what to check, not who is wrong.</strong> &ldquo;Email or password is wrong.&rdquo; One sentence; it never says which of the two, so nobody learns whether an address has an account.</T></li>
        <li><T><strong>The notice says what happened and what is safe.</strong> &ldquo;You&apos;re signed out. Your notes are kept in your account.&rdquo; Or &ldquo;Your account and all its notes and pictures were deleted.&rdquo;</T></li>
        <li><T><strong>This browser&apos;s notes name the account they belong to.</strong> &ldquo;This browser still has 3 notes of you@example.com. Sign in to that account to keep syncing them.&rdquo;</T></li>
        <li><T><strong>The button and the title are Title Case; the links are sentences.</strong> Sign In; &ldquo;Forgot your password?&rdquo;, &ldquo;New here? Create an account&rdquo; (<a href={ href('Patterns', 'Writing') }>Writing</a>). WordMe.sh writes &ldquo;Sign in&rdquo;.</T></li>
        <li><T><strong>Closed to new accounts, it says so in the same place.</strong> &ldquo;New here? Notebook is invite only for now.&rdquo;, no link.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Measurements</T></h2>
      <ul className="gd-list">
        { MEASURES.map(([part, value, why]) => <li key={ part }><T><strong>{ part }:</strong> { value }. { why }</T></li>) }
      </ul>

      <h2 className="gd-h2"><T>On a Phone</T></h2>
      <p className="gd-p"><T>
        The same page at an iPhone&apos;s width (393): the bar and the card take the screen&apos;s width less 16 at each
        side, the card 8 in (<a href={ href('Foundations', 'Spacing') }>Spacing › On a Phone</a>: the page keeps 16
        at the screen&apos;s edges and a card takes 8, so the fields get the width). The fields stay large and the button the card&apos;s width, so everything is a thumb&apos;s
        reach; the alerts wrap, never scroll.
      </T></p>
      <figure className="si-figure si-phone">
        <figcaption><T>393 wide, every alert shown</T></figcaption>
        <SignInPage id="si-phone" notice notes error />
      </figure>

      <h2 className="gd-h2"><T>In a Light and a Dark Theme</T></h2>
      <p className="gd-p"><T>
        Every alert at once on an Apollo White page and a Tokyo Neon one. Each alert is a Callout, so its colours are the
        theme&apos;s own.
      </T></p>
      <div className="si-both">
        <figure className="si-figure"><figcaption><T>Apollo White (light)</T></figcaption><SignInPage id="si-light" stage="apollo-white" notice notes error /></figure>
        <figure className="si-figure"><figcaption><T>Tokyo Neon (dark)</T></figcaption><SignInPage id="si-dark" stage="tokyo-neon" notice notes error /></figure>
      </div>

      <h2 className="gd-h2"><T>Keyboard and Screen Readers</T></h2>
      <ul className="gd-list">
        <li><T><strong>Every field has its label.</strong> A real <code>&lt;label&gt;</code> above each; <code>autocomplete=&quot;email&quot;</code> and <code>&quot;current-password&quot;</code>, so a password manager fills both. Password&apos;s Show and Hide is a button named for what it does.</T></li>
        <li><T><strong>Each alert is said as it should be.</strong> The error is <code>role=&quot;alert&quot;</code>: said at once when it appears, without moving focus. The notice is <code>role=&quot;status&quot;</code>, said politely; this browser&apos;s notes are <code>role=&quot;note&quot;</code>, a standing note rather than news.</T></li>
        <li><T><strong>Tab goes in reading order.</strong> Back, the logo, the notice&apos;s ×, Email, Password, Show, Forgot your password?, Sign In, Create an account. In an app, Email takes focus when the page opens (<code>autoFocus</code>).</T></li>
        <li><T><strong>Enter in either field signs in.</strong> One form, one submit button; <code>noValidate</code>, so the page&apos;s own error speaks, not the browser&apos;s bubble.</T></li>
        <li><T><strong>The card is named by its title.</strong> A <code>&lt;section aria-labelledby&gt;</code> on Sign In, inside the app&apos;s <code>&lt;main&gt;</code>.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        From NURVUS&apos;s parts: <a href={ href('Components', 'Callout') }>Callout</a> for every alert,{ ' ' }
        <a href={ href('Components', 'TextField') }>TextField</a>, <a href={ href('Components', 'Button') }>Button</a>{ ' ' }
        (Back is a link drawn as a ghost button: it takes Space as a button does),{ ' ' }
        <a href={ href('Components', 'Link') }>Link</a> and{ ' ' }
        <a href={ href('Components', 'Text') }>Text</a>. In React or in Respawn, the same markup:
      </T></p>
      <Example owner="Guide" code={ REACT } respawn={ RESPAWN } codeOpen />

      <h2 className="gd-h2"><T>Another Way: A Sign-In Link First (FieldRun)</T></h2>
      <p className="gd-p"><T>
        FieldRun lets people in another way: no card, and the first door is a link by email, not a password. Its people
        sign in rarely, on a phone, from an email that sent them a job; a link, or the 6-digit code in it, needs nothing
        remembered. The same layout here, from NURVUS&apos;s parts.
      </T></p>

      <h3 className="si-h3"><T>Try the Link First</T></h3>
      <p className="gd-p"><T>
        Type an address and press <strong>Email Me a Sign-In Link</strong> for the code; <strong>Use My Password</strong>{ ' ' }
        for the third door, where <strong>Sign In</strong> shows the error. Type a slip such as you@gmial.com for Did You
        Mean. Nothing is sent, and the links stay on this page.
      </T></p>
      <LinkFirstPage />
      <figure className="si-figure si-phone">
        <figcaption><T>393 wide, an address typed</T></figcaption>
        <LinkFirstPage initialEmail="you@example.com" />
      </figure>

      <h3 className="si-h3"><T>How It Differs from the Card</T></h3>
      <ul className="gd-list">
        { LINK_DIFFERS.map(([part, why]) => <li key={ part }><T><strong>{ /[.?!]$/.test(part) ? part : `${part}.` }</strong> { why }</T></li>) }
      </ul>

      <h3 className="si-h3"><T>When to Pick Which</T></h3>
      <ul className="gd-list">
        <li><T><strong>The card and a password:</strong> an app used every day on one device, a notes app. The password manager fills it, one press signs in, and the alerts above Email say what this device still holds.</T></li>
        <li><T><strong>A link first:</strong> people who sign in rarely, from an email, on a phone: a job sent by email, an invitation, a shared report. Nothing to remember, nothing to reset; the password stays for whoever wants one.</T></li>
      </ul>

      <h3 className="si-h3"><T>Link First: Measurements</T></h3>
      <ul className="gd-list">
        { LINK_MEASURES.map(([part, value, why]) => <li key={ part }><T><strong>{ part }:</strong> { value }. { why }</T></li>) }
      </ul>

      <h3 className="si-h3"><T>Link First: Keyboard and Screen Readers</T></h3>
      <ul className="gd-list">
        <li><T><strong>Tab goes in reading order.</strong> Go back, the logo, Email, Did You Mean when it shows, then the open door&apos;s own: Email Me a Sign-In Link; or the code, Sign In, Send It Again, Wrong Address? Change It; or Password, Show password, Forgot Your Password?, Sign In. Then the other door, Create an Account, See How Notebook Works.</T></li>
        <li><T><strong>Forgot Your Password? comes after its field.</strong> It is drawn on the label&apos;s line but sits after Password and its eye in the page, so Tab meets it once the password is typed, in the card&apos;s order.</T></li>
        <li><T><strong>A new door moves focus to its field.</strong> The button pressed is gone, so focus goes to the code, the password, or Email (Wrong Address?), never back to the top of the page.</T></li>
        <li><T><strong>The code field says what it is.</strong> <code>inputmode=&quot;numeric&quot;</code> for the number keys, <code>autocomplete=&quot;one-time-code&quot;</code>, so a phone offers the code from the email.</T></li>
        <li><T><strong>One error, under the fields.</strong> A danger Callout (<code>role=&quot;alert&quot;</code>), for whichever door is open: said at once, without moving focus.</T></li>
        <li><T><strong>Back is named.</strong> An icon alone, so <code>aria-label=&quot;Go back&quot;</code>.</T></li>
      </ul>

      <h3 className="si-h3"><T>Link First: How to Build It</T></h3>
      <p className="gd-p"><T>
        The same parts and <a href={ href('Components', 'Divider') }>Divider</a> for &ldquo;or&rdquo; and the line above the
        way to an account. Every door is one form, so Enter sends the link, the code or the password. In React or in
        Respawn:
      </T></p>
      <Example owner="Guide" code={ REACT_LINK } respawn={ RESPAWN_LINK } codeOpen />
    </div>
  );
}
