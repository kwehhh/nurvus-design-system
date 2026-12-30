import React from 'react';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';

// The word choices, each with what to write, what not to, and why. Every one came from a real screen (FieldRun).
const CHOICES = [
  {
    rule: 'Buttons and headings are Title Case; everything else is sentence case.',
    write: ['Create Run', 'Approve the Photos', 'Send It Again', 'Back to Sign In', 'Payment Method', 'What to Photograph'],
    not: ['Create run', 'APPROVE THE PHOTOS', 'Payment method'],
    why: (
      <>
        A label is a command, set apart from the sentences round it. Articles, short joining words and short
        prepositions stay lower case in the middle; a verb&apos;s own particle is part of the verb (Sign In, Set Up).
        A heading is a name set apart in the same way, so it takes the same case: a page&apos;s title, a
        section&apos;s heading, and the <a href={ href('Components', 'Anchor') }>Anchor</a> rows that repeat them. Field labels, table column titles, tags, messages and a
        confirm&apos;s question stay sentence case. The full rule is on <a href={ href('Components', 'Button') }>Button</a>.
      </>
    ),
  },
  {
    rule: 'Say what it does, to what.',
    write: ['Remove Template', 'Save Changes', 'Send to the Runner'],
    not: ['Remove', 'OK', 'Yes', 'Submit'],
    why: (
      <>
        A verb and the thing it acts on. A label is often read alone: a screen reader lists a page&apos;s buttons by
        their words, and a hurried eye reads only the button. The same action on something new and on something that
        exists can differ: Save Template on a new one, Save Changes on one being edited.
      </>
    ),
  },
  {
    rule: 'No label or message ends in three dots.',
    write: ['Choose Two Pictures', 'Rename', 'Change Password', 'Uploading 3 pictures', 'Loading your runs'],
    not: ['Choose Two Pictures...', 'Rename…', 'Choose...', 'Uploading…', 'Loading your runs...'],
    why: (
      <>
        A button, a link or a menu&apos;s item that opens a dialog, a picker or a form says so with its words, never
        with &ldquo;…&rdquo; or &ldquo;...&rdquo; after them (an old desktop habit). The dots add nothing a person acts
        on: the label already says what happens, and what opens next shows itself. They read as a label that was cut
        short, and they end up on some buttons and not on others. The same goes for a status while work goes on:
        &ldquo;Uploading 3 pictures&rdquo;, &ldquo;Loading your runs&rdquo;, &ldquo;Saving&rdquo;, with no dots after.
        What shows that something is going is what moves: a <a href={ href('Components', 'Loader') }>Loader</a>, a{ ' ' }
        <a href={ href('Components', 'Progress') }>Progress</a> bar, a <a href={ href('Components', 'Skeleton') }>Skeleton</a>,
        a button&apos;s ring. Dots are punctuation standing in for that motion: they never move, a screen reader reads
        them aloud or drops them, and they say nothing the words have not. One thing is left alone, because nobody
        wrote it: words the layout cuts because they do not fit on their line (a long value in a narrow row) end in
        &ldquo;…&rdquo; drawn by the browser or the phone, and the whole text is still there to be read.
      </>
    ),
  },
  {
    rule: 'Remove, not Delete.',
    write: ['Remove Template', 'Remove Photo', 'Delete My Account'],
    not: ['Delete Template', 'Delete Photo'],
    why: (
      <>
        Taking a thing out of a list or off a record is <strong>Remove</strong>: it is what the person sees happen,
        and what was made from it stays (runs already sent from a template are unchanged). <strong>Delete</strong> is
        kept for the one thing that ends for good: an account.
      </>
    ),
  },
  {
    rule: 'A confirm asks what goes, and its buttons answer it.',
    told: ['write', 'not'],
    write: ['\u201cRemove your photo?\u201d Keep It, then Remove Photo', '\u201cDelete your account?\u201d Keep My Account, then Delete My Account'],
    not: ['\u201cAre you sure?\u201d No, then Yes', '\u201cRemove?\u201d Cancel, then OK'],
    why: (
      <>
        The question names the thing, in sentence case, and ends in a question mark. The go-ahead repeats its verb and
        its thing, so it reads the same on its own. The way out says what stays: <strong>Keep It</strong>, never Cancel,
        which is itself an action where Cancel the Run exists, and never Yes or No, which mean nothing without the
        question. Where the buttons go is on <a href={ href('Patterns', 'Actions') }>Actions</a>.
      </>
    ),
  },
  {
    rule: 'After it, say what happened, and what did not change.',
    write: ['Removed “Neon Signs”. Runs already sent are unchanged.'],
    not: ['Success!', 'Template deleted.'],
    why: (
      <>
        Past tense, the thing by its own name in quotation marks, then the answer to the worry the action raises
        (what about the runs I already sent?). One or two short sentences.
      </>
    ),
  },
  {
    rule: 'When it fails, say what did not happen, then what to do.',
    write: ['Couldn’t remove that template. Try again.', 'This link has expired. Ask the company that sent it for a new one.'],
    not: ['Error 500', 'Something went wrong.'],
    why: (
      <>
        The person needs to know where they stand and what to do next, not what broke. A code helps nobody reading it.
      </>
    ),
  },
  {
    rule: 'An action that adds leads with a +.',
    told: ['not'],
    write: ['+ Add Photo', '+ Create Run', '+ New Template'],
    not: ['Add Photo (no icon)', 'A typed “+”'],
    why: (
      <>
        The plus is the <code>add</code> icon, never a typed character, and it says &ldquo;this makes something
        new&rdquo; before the words do. A button that finishes an add form (Add to Team, Create Account) does not take
        it (<a href={ href('Components', 'Button') }>Button</a>).
      </>
    ),
  },
  {
    rule: 'One word for one thing, everywhere.',
    told: ['write', 'not'],
    write: ['a run, a runner: on the landing page, a button, a heading, a mail, the database'],
    not: ['a job here, a run there, a task in the mail'],
    why: (
      <>
        Pick the word once and use it in every label, heading, message and mail. Two words for one thing read as two
        things.
      </>
    ),
  },
  {
    rule: 'One verb for one action, everywhere.',
    told: ['write', 'not'],
    write: ['Reassign beside the reviewer, Reassign beside the runner, “Reassigned to Rick” after'],
    not: ['Change beside one person, Reassign beside the other, Switch in the mail'],
    why: (
      <>
        The same goes for verbs. Where two buttons do the same thing to two different people or things, they take the
        same verb, and the message after it and the history line repeat it. A second verb makes the person ask whether
        it does something else. Where the action really is different, the verb says so: Remove takes
        someone off, Reassign hands it to someone else.
      </>
    ),
  },
  {
    rule: 'Typographer’s marks.',
    write: ['Couldn’t', '“Neon Signs”', 'Sim Signs · Admin'],
    not: ['Couldn\'t', '"Neon Signs"'],
    why: (
      <>
        Curly apostrophes and quotation marks in every string a person reads. A middle dot joins two short facts on one
        line.
      </>
    ),
  },
];

// The examples are English labels and stay as they are in every language; a list named in `told` is a description
// of them (“Keep It, then Remove Photo”), whose joining words are translated.
const said = (c, list) => (c.told || []).includes(list);

/** Patterns: the words on controls and in messages, and why each choice was made. */
export default function Writing() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Writing') }</h1>
      <p className="dx-lede"><T>
        The words on a control are part of its design. These are the choices NURVUS makes, each with what to write,
        what not to, and why. Each came from a real screen, in NURVUS or in the first app built on it (FieldRun).
      </T></p>

      { CHOICES.map((c, i) => (
        <section key={ c.rule } className="pt-choice" aria-labelledby={ `pt-choice-${i}` }>
          <h2 className="gd-h2" id={ `pt-choice-${i}` }><span className="gd-n" aria-hidden="true">{ i + 1 }</span>{ tx(c.rule) }</h2>
          <div className="pt-do">
            <div className="pt-yes">
              <p className="pt-tag">{ tx('Write') }</p>
              <ul>{ c.write.map((w) => <li key={ w }>{ said(c, 'write') ? tx(w) : w }</li>) }</ul>
            </div>
            <div className="pt-no">
              <p className="pt-tag">{ tx('Not') }</p>
              <ul>{ c.not.map((w) => <li key={ w }>{ said(c, 'not') ? tx(w) : w }</li>) }</ul>
            </div>
          </div>
          <p className="gd-p"><T>{ c.why }</T></p>
        </section>
      )) }
    </div>
  );
}
