import React from 'react';
import { Table, Tag, Text } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Typography.scss';
import TypographyInPractice from './TypographyInPractice';

const ROLES = ['display', 'title', 'body', 'caption', 'mono'];
const USE = {
  display: 'The one big headline on a page.',
  title: 'Section headings.',
  body: 'Running text: paragraphs, descriptions.',
  caption: 'Labels, captions, table cells, notes.',
  mono: 'Values: hex codes, tokens, numbers, code.',
};

/** A CSS custom property's value on <html>. */
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/** "1.375rem" -> "1.375rem (22px)": the token, and what it is at the default 16px. */
const withPx = (value) => (/^[\d.]+rem$/.test(value) ? `${value} (${+(parseFloat(value) * 16).toFixed(2)}px)` : value);

/** The two small roles, read from the tokens as the five are. */
const SMALL = ['hint', 'eyebrow'];
const SMALL_USE = {
  hint: 'Help and an error under the field or control they are about, 4 under it. Muted for help; an error in the danger colour.',
  eyebrow: 'A group’s name over the things it names: a menu’s section, a list’s group, the line over a page’s headline. In capitals, semibold, muted.',
};
const SMALL_CODE = `<Text as="p" variant="hint" tone="muted">We only use this to send your receipt.</Text>

<Text as="p" variant="eyebrow" tone="muted">Reports</Text>`;

const WHICH = `<>
  <Title level={ 2 }>Billing</Title>

  <Text as="p" variant="body">
    A paragraph is Text rendered as a p: body size, body line height.
  </Text>

  <Text as="p" variant="caption" tone="muted">
    A note under it, smaller and quieter.
  </Text>
</>`;

const EMPHASIS = `<>
  <Text as="p" variant="body">
    Your plan renews on <strong>1 December</strong>. You can
    <em> change it any time</em> in <Link href="#">Billing</Link>.
    The old price was <s>$49</s>; it's now $39. Your
    account id is <code>acct_42</code>.
  </Text>

  <Text as="p" variant="body" weight="semibold">
    A whole line in semibold, for a label that has to stand out.
  </Text>
</>`;

/** Foundations: the typefaces, the type roles, the scale, and how to write with them. */
export default function Typography() {
  const roles = ROLES.map((role) => ({
    key: role,
    role,
    size: cssVar(`--nv-type-${role}-size`),
    line: cssVar(`--nv-type-${role}-line`),
    weight: cssVar(`--nv-type-${role}-weight`),
    use: USE[role],
  }));

  const small = SMALL.map((role) => ({
    role,
    size: cssVar(`--nv-type-${role}-size`),
    line: cssVar(`--nv-type-${role}-line`),
    weight: cssVar(`--nv-type-${role}-weight`),
    use: SMALL_USE[role],
  }));

  return (
    <div className="dx-page gd ty">
      <h1 className="dx-page-title">{ t('Typography') }</h1>
      <p className="dx-lede"><T>
        Two typefaces, five type roles, one scale, and two small roles for the words a part sets against something
        bigger. Sizes come from tokens (<code>--nv-type-*</code>), so every page that uses them matches.
      </T></p>

      <h2 className="gd-h2"><T>The Typefaces</T></h2>
      <div className="ty-faces">
        <div className="ty-face">
          <span className="ty-face-sample">Aa</span>
          <h3>Inter</h3>
          <p><T>
            For everything you read. Made for screens by Rasmus Andersson (first released 2017), open source (SIL Open
            Font License). Tall lowercase letters stay clear at small sizes, and its numbers can line up in columns. This site loads the variable version: one file with every weight from 100 to 900 (see <a href="#/Foundations/Animated%20type">Animated type</a>).
          </T></p>
          <p className="ty-alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
        </div>
        <div className="ty-face ty-face-mono">
          <span className="ty-face-sample">{ '{}' }</span>
          <h3>JetBrains Mono</h3>
          <p><T>
            For code and values: hex colors, tokens, ids. Every character is the same width, so code lines up. Open
            source (SIL Open Font License), from JetBrains (2020). Ligatures are off, so <code>{ '<!--' }</code> and{ ' ' }
            <code>{ '->' }</code> look exactly as typed.
          </T></p>
          <p className="ty-alphabet">#245CC7 --nv-accent 0O 1lI {'{ } ( ) => !== <!--'}</p>
        </div>
      </div>
      <p className="gd-note"><T>
        One import loads both: <code>{ "import '@nurvus/ui/fonts.css';" }</code> brings Inter (the variable version, every
        weight in one file) and JetBrains Mono 400 and 500, the families <code>--nv-font-sans</code> and{ ' ' }
        <code>--nv-font-mono</code> name. Your app serves them, bundled like any CSS import; nothing loads from Google, and a
        browser downloads only the alphabets a page uses. Without it the system&apos;s own font is used instead.
      </T></p>

      <h2 className="gd-h2"><T>The Five Type Roles</T></h2>
      <p className="gd-p"><T>Use them with <code>Text</code>: <code>{ '<Text variant="caption">' }</code>.</T></p>
      <div className="ty-roles">
        { roles.map((r) => (
          <div key={ r.role } className="ty-role">
            <div className="ty-role-meta">
              <Tag tone={ r.role === 'body' ? 'accent' : 'neutral' }>{ r.role }</Tag>
              <span>{ withPx(r.size) } / { withPx(r.line) } · { r.weight }</span>
            </div>
            <Text as="p" variant={ r.role } className="ty-role-sample">
              { r.role === 'mono' ? '#245CC7 --nv-accent-fill' : 'Build the interface once.' }
            </Text>
            <span className="ty-role-use">{ tx(r.use) }</span>
          </div>
        )) }
      </div>

      <h2 className="gd-h2"><T>In Practice</T></h2>
      <p className="gd-p"><T>
        A sign-in card from NURVUS&apos;s parts (<a href={ href('Patterns', 'Sign in') }>Patterns › Sign In</a>), every
        text in it labelled: what draws it, its size on its line, its weight, and the role when the size and the line are
        a role&apos;s. The labels are read from the card as your browser draws it, so they follow a theme or your text
        size. Words inside a component (a field&apos;s label, a button&apos;s words) take the component&apos;s own size, on the
        same scale: most are a role&apos;s size at another weight.
      </T></p>
      <TypographyInPractice />

      <h2 className="gd-h2"><T>What is 13px?</T></h2>
      <p className="gd-p"><T>
        The code and value size. JetBrains Mono's letters are wider than Inter's, so code set one pixel smaller looks
        the same size as 14px caption text next to it. 13 isn't a multiple of 4, and font sizes don't need to be: what
        sits on the grid is the 20px line under it.
      </T></p>
      <div className="ty-compare">
        <div><span className="ty-compare-label"><T>Inter 14px (caption)</T></span><span className="ty-14">Rows per page</span></div>
        <div><span className="ty-compare-label"><T>JetBrains Mono 13px (mono)</T></span><span className="ty-13">rows_per_page</span></div>
        <div><span className="ty-compare-label"><T>JetBrains Mono 14px, for comparison</T></span><span className="ty-13 ty-13-as-14">rows_per_page</span></div>
      </div>

      <h2 className="gd-h2"><T>Text Under 14</T></h2>
      <p className="gd-p"><T>
        Running text is never under 14: a sentence, an address, a table cell or a label is <code>caption</code> (14 on
        20) or <code>body</code>. A size under 14 belongs to a part, for words that sit against something bigger that
        says what they are about: a hint under its field, a count after its label. Words on their own at 12 are hard to
        read at arm&apos;s length, so a page never sets its own text there. To make text quieter, use the muted colour at
        14, not a smaller size.
      </T></p>
      <div className="ty-compare ty-under">
        <div>
          <span className="ty-compare-label"><T>13 on 20 · a tooltip, a page-link row (Anchor), a mono value</T></span>
          <span className="ty-u13-20">Copy the link</span>
        </div>
        <div>
          <span className="ty-compare-label"><T>12 on 18 · a Badge&apos;s count, a Tag</T></span>
          <span className="ty-u12-18">In progress</span>
        </div>
        <div>
          <span className="ty-compare-label"><T>12 on 16 · help and error text under a field (hint)</T></span>
          <span className="ty-u12-hint">We only use this to send your receipt.</span>
        </div>
        <div>
          <span className="ty-compare-label"><T>12 on 16 · a group&apos;s name, in capitals (eyebrow)</T></span>
          <span className="ty-u12-caps">Reports</span>
        </div>
        <div>
          <span className="ty-compare-label"><T>12 on 16 · a calendar&apos;s day heads, a legend, the smallest Button</T></span>
          <span className="ty-u12-16">Mon Tue Wed Thu Fri</span>
        </div>
        <div>
          <span className="ty-compare-label"><T>11 · a history row&apos;s number and time</T></span>
          <span className="ty-u11">12 · 9:41 AM</span>
        </div>
      </div>
      <Table
        className="gd-api"
        columns={ [
          { dataKey: 'size', title: tx('Size') },
          { dataKey: 'use', title: tx('What may use it') },
          { dataKey: 'where', title: tx('Where it is today') },
        ] }
        data={ [
          { key: 2, size: tx('13 on 20'), use: tx('Values and code (the mono role); short words that float (a tooltip) or index a page (a page-link row).'), where: tx('Text mono, Tooltip, Anchor, a small Avatar’s initials, a Menu section’s title with an icon') },
          { key: 3, size: tx('12 on 18'), use: tx('A count or a status in its own pill.'), where: 'Badge, Tag' },
          { key: 1, size: tx('12 on 16'), use: tx('Help text and an error under a field: the hint role.'), where: 'TextField, DateField, TimeField, Checkbox' },
          { key: 4, size: tx('12 on 16'), use: tx('A group’s name in capitals: the eyebrow role. A calendar’s day heads and a small grid’s legend; an option’s second line; the smallest (mini) Button’s words; a Slider’s marks.'), where: tx('PageHeader eyebrow, a secondary Title, Menu and Select group names, Calendar, DateField, Heatmap, Select, Button mini, Slider, ImageFallback small') },
          { key: 5, size: '11', use: tx('Nothing new. A row’s number and time in a dense list.'), where: 'HistoryList' },
        ] }
      />
      <p className="gd-p"><T>
        In an app: reach for the part, and its small text comes with it. Where an app draws a field or a group of its
        own, it uses one of the two small roles below, never a size written by hand. Nothing an app writes itself is
        under 12, and 11 stays HistoryList&apos;s alone.
      </T></p>

      <h3 className="gd-h3" id="small-roles"><T>Two Small Roles: Hint and Eyebrow</T></h3>
      <p className="gd-p"><T>
        Two of those small sizes have a name, so an app that draws its own field or its own group writes the role and
        not the numbers: <code>{ '<Text variant="hint">' }</code> and <code>{ '<Text variant="eyebrow">' }</code>. They
        are the sizes NURVUS&apos;s own parts use (TextField&apos;s help and error, Checkbox&apos;s hint; Menu&apos;s and
        Select&apos;s group names, PageHeader&apos;s eyebrow), from the same tokens, so an app&apos;s own match them. Neither
        is for running text: a sentence that stands on its own is <code>caption</code> or <code>body</code>.
      </T></p>
      <div className="ty-roles ty-small">
        { small.map((r) => (
          <div key={ r.role } className="ty-small-role">
            <div className="ty-small-meta">
              <Tag tone="neutral">{ r.role }</Tag>
              <span>{ withPx(r.size) } / { withPx(r.line) } · { r.weight }{ r.role === 'eyebrow' ? ` · ${tx('capitals')}` : '' }</span>
            </div>
            <Text as="p" variant={ r.role } tone="muted" className="ty-small-sample">
              { r.role === 'hint' ? 'We only use this to send your receipt.' : 'Reports' }
            </Text>
            <span className="ty-role-use">{ tx(r.use) }</span>
          </div>
        )) }
      </div>
      <pre className="ty-small-code" tabIndex={ 0 } role="region" aria-label={ tx('The two small roles in code') }><code>{ SMALL_CODE }</code></pre>
      <ul className="gd-list">
        <li><T><strong>hint</strong> goes under the thing it explains, 4 from it, and is tied to it for screen readers
          (<code>aria-describedby</code>; in React Native <code>accessibilityHint</code>). It is 12 on a 16 line, in the
          muted colour: smaller than the label and the value of its field, so the three read in that order, and its
          line is on the 4 grid, so a field with help is a whole number of steps tall (20, 4, 40, 4, 16).</T></li>
        <li><T><strong>eyebrow</strong> goes over the things it names, one line, a word or two. Capitals are slower to
          read, so never a sentence. Over a page&apos;s one headline PageHeader sets its letters wider apart and in the
          accent; everywhere else it is muted.</T></li>
        <li><T>Not for a table&apos;s cells, a label beside a field, or a note under a paragraph: those are{ ' ' }
          <code>caption</code>, in the muted colour when they should be quieter.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Lines on the Grid</T></h2>
      <p className="gd-p"><T>
        Every line height of the five roles is a multiple of 4: title 28, body 24, caption and mono 20. So a block of
        text is always a whole number of grid steps tall, and spacing below it stays on the grid. The faint lines are
        every 4px. (The two small roles&apos; 16 is on it too.)
      </T></p>
      <div className="ty-grid">
        <Text as="p" variant="body"><T>
          A paragraph in the body role: 16px type on a 24px line. Six grid steps per line, however many lines it runs to,
          so whatever comes after it starts on the grid too.
        </T></Text>
      </div>

      <h2 className="gd-h2"><T>Text, Title or a paragraph?</T></h2>
      <Table
        className="gd-api"
        columns={ [
          { dataKey: 'use', title: tx('For') },
          { dataKey: 'how', title: tx('Use'), render: (v) => <code>{ v }</code> },
        ] }
        data={ [
          { key: 1, use: tx('A heading in the page outline (h1 to h6)'), how: '<Title level={2}>' },
          { key: 2, use: tx('A paragraph'), how: '<Text as="p" variant="body">' },
          { key: 3, use: tx('A label, note or table cell'), how: '<Text variant="caption" tone="muted">' },
          { key: 4, use: tx('A value: color, id, token'), how: '<Text variant="mono">' },
          { key: 5, use: tx('The one big headline'), how: '<Text as="h1" variant="display">' },
          { key: 6, use: tx('Words inside a line'), how: '<Text> (a span), or just text' },
          { key: 7, use: tx('Help or an error under a field of your own'), how: '<Text as="p" variant="hint" tone="muted">' },
          { key: 8, use: tx('A group’s name over its things'), how: '<Text variant="eyebrow" tone="muted">' },
        ] }
      />
      <Example owner="Guide" code={ WHICH } codeOpen />

      <h2 className="gd-h2"><T>A Card&apos;s Title, and Words People Wrote</T></h2>
      <ul className="gd-list">
        <li><T><strong>A card&apos;s title</strong> (a note, a run, a photo&apos;s name on its card): the body role at semibold,
          16px on a 24px line, <code>{ '<Text variant="body" weight="semibold">' }</code>. The title role (22px) is for
          a page&apos;s sections; on a card it shouts over the words under it.</T></li>
        <li><T><strong>A window&apos;s title, and a Panel&apos;s</strong> (a Modal&apos;s, a Sheet&apos;s, a Panel&apos;s): Title level 3, 18px on a 24px line, semibold. It
          stands beside the window&apos;s Close, whose × is drawn 10px wide, and the title role&apos;s 22px beside that read as
          two things; a Panel&apos;s title follows, so a card and the window opened from it name themselves at one size. The
          window&apos;s head is as tall as that line; the Close&apos;s square reaches over and under it.</T></li>
        <li><T><strong>Words people wrote</strong> (a note, a comment): the body role, 16px, never caption, at any size of
          card. They are what the card is for; a label beside them can be caption.</T></li>
        <li><T><strong>A list&apos;s items in a card</strong> (a checklist): <a href={ href('Components', 'Checkbox') }>Checkbox</a>&apos;s
          own size, 14px on a 20px line beside its 16px box, while the note&apos;s text beside them stays 16.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Fields on a Touch Screen</T></h2>
      <p className="gd-p"><T>
        Everything you type in is 16px on a touch screen, whatever its size: under 16px, iPhone zooms the page in when a
        field takes focus. <a href={ href('Components', 'TextField') }>TextField</a> and{ ' ' }
        <a href={ href('Components', 'DateField') }>DateField</a> do it themselves; a field of your own needs{ ' ' }
        <code>{ '@media (pointer: coarse) { font-size: 1rem }' }</code>. A <a href={ href('Components', 'Select') }>Select</a> is a
        button, not a field you type in, so it keeps its size.
      </T></p>

      <h2 className="gd-h2"><T>Bold, Italic, Underline</T></h2>
      <ul className="gd-list">
        <li><T><strong>Bold:</strong> <code>{ '<strong>' }</code> for words that matter (screen readers know). For a label's look, <code>weight="semibold"</code>.</T></li>
        <li><T><em>Italic:</em> <code>{ '<em>' }</code> for stress, sparingly. Not for whole paragraphs: long italic is hard to read.</T></li>
        <li><T><strong>Underline:</strong> only links. People read an underline as "I can click this", so don't underline anything else.</T></li>
        <li><T><s>Strikethrough:</s> <code>{ '<s>' }</code> for something replaced, like an old price.</T></li>
        <li><T><strong>Code:</strong> <code>{ '<code>' }</code> inside a line; <code>{ '<Text variant="mono">' }</code> for a value on its own.</T></li>
        <li><T><strong>Links:</strong> the <a href={ href('Components', 'Link') }>Link</a> component.</T></li>
      </ul>
      <Example owner="Guide" code={ EMPHASIS } codeOpen />
    </div>
  );
}
