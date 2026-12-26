import React from 'react';
import { Table, Tag, Text } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
import './Guides.scss';
import './Typography.scss';
import TypographyInPractice from './TypographyInPractice';

const ROLES = ['display', 'title', 'body', 'caption', 'mono'];
const USE = {
  display: 'The one big headline on a page.',
  title: 'Section headings and panel titles.',
  body: 'Running text: paragraphs, descriptions.',
  caption: 'Labels, captions, table cells, notes.',
  mono: 'Values: hex codes, tokens, numbers, code.',
};

/** A CSS custom property's value on <html>. */
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/** "1.375rem" -> "1.375rem (22px)": the token, and what it is at the default 16px. */
const withPx = (value) => (/^[\d.]+rem$/.test(value) ? `${value} (${+(parseFloat(value) * 16).toFixed(2)}px)` : value);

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

  return (
    <div className="dx-page gd ty">
      <h1 className="dx-page-title">Typography</h1>
      <p className="dx-lede">
        Two typefaces, five type roles, one scale. Sizes come from tokens (<code>--nv-type-*</code>), so every page that
        uses them matches.
      </p>

      <h2 className="gd-h2">The Typefaces</h2>
      <div className="ty-faces">
        <div className="ty-face">
          <span className="ty-face-sample">Aa</span>
          <h3>Inter</h3>
          <p>
            For everything you read. Made for screens by Rasmus Andersson (first released 2017), open source (SIL Open
            Font License). Tall lowercase letters stay clear at small sizes, and its numbers can line up in columns. This site loads the variable version: one file with every weight from 100 to 900 (see <a href="#/Foundations/Animated%20type">Animated type</a>).
          </p>
          <p className="ty-alphabet">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
        </div>
        <div className="ty-face ty-face-mono">
          <span className="ty-face-sample">{ '{}' }</span>
          <h3>JetBrains Mono</h3>
          <p>
            For code and values: hex colors, tokens, ids. Every character is the same width, so code lines up. Open
            source (SIL Open Font License), from JetBrains (2020). Ligatures are off, so <code>{ '<!--' }</code> and{ ' ' }
            <code>{ '->' }</code> look exactly as typed.
          </p>
          <p className="ty-alphabet">#245CC7 --nv-accent 0O 1lI {'{ } ( ) => !== <!--'}</p>
        </div>
      </div>
      <p className="gd-note">
        One import loads both: <code>{ "import '@nurvus/ui/fonts.css';" }</code> brings Inter (the variable version, every
        weight in one file) and JetBrains Mono 400 and 500, the families <code>--nv-font-sans</code> and{ ' ' }
        <code>--nv-font-mono</code> name. Your app serves them, bundled like any CSS import; nothing loads from Google, and a
        browser downloads only the alphabets a page uses. Without it the system&apos;s own font is used instead.
      </p>

      <h2 className="gd-h2">The Five Type Roles</h2>
      <p className="gd-p">Use them with <code>Text</code>: <code>{ '<Text variant="caption">' }</code>.</p>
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
            <span className="ty-role-use">{ r.use }</span>
          </div>
        )) }
      </div>

      <h2 className="gd-h2">In Practice</h2>
      <p className="gd-p">
        A sign-in card from NURVUS&apos;s parts (<a href={ href('Patterns', 'Sign in') }>Patterns › Sign In</a>), every
        text in it labelled: what draws it, its size on its line, its weight, and the role when the size and the line are
        a role&apos;s. The labels are read from the card as your browser draws it, so they follow a theme or your text
        size. Words inside a component (a field&apos;s label, a button&apos;s words) take the component&apos;s own size, on the
        same scale: most are a role&apos;s size at another weight.
      </p>
      <TypographyInPractice />

      <h2 className="gd-h2">What is 13px?</h2>
      <p className="gd-p">
        The code and value size. JetBrains Mono's letters are wider than Inter's, so code set one pixel smaller looks
        the same size as 14px caption text next to it. 13 isn't a multiple of 4, and font sizes don't need to be: what
        sits on the grid is the 20px line under it.
      </p>
      <div className="ty-compare">
        <div><span className="ty-compare-label">Inter 14px (caption)</span><span className="ty-14">Rows per page</span></div>
        <div><span className="ty-compare-label">JetBrains Mono 13px (mono)</span><span className="ty-13">rows_per_page</span></div>
        <div><span className="ty-compare-label">JetBrains Mono 14px, for comparison</span><span className="ty-13 ty-13-as-14">rows_per_page</span></div>
      </div>

      <h2 className="gd-h2">Text Under 14</h2>
      <p className="gd-p">
        Running text is never under 14: a sentence, an address, a table cell or a label is <code>caption</code> (14 on
        20) or <code>body</code>. A size under 14 belongs to a part, for words that sit against something bigger that
        says what they are about: a hint under its field, a count after its label. Words on their own at 12 are hard to
        read at arm&apos;s length, so a page never sets its own text there. To make text quieter, use the muted colour at
        14, not a smaller size.
      </p>
      <div className="ty-compare ty-under">
        <div>
          <span className="ty-compare-label">13 on 18 · help and error text under a field</span>
          <span className="ty-u13-18">We only use this to send your receipt.</span>
        </div>
        <div>
          <span className="ty-compare-label">13 on 20 · a tooltip, an Anchor&apos;s rows, the mono role</span>
          <span className="ty-u13-20">Copy the link</span>
        </div>
        <div>
          <span className="ty-compare-label">12 on 18 · a Badge&apos;s count, a Tag</span>
          <span className="ty-u12-18">In progress</span>
        </div>
        <div>
          <span className="ty-compare-label">12 on 16 · a group&apos;s name, in capitals</span>
          <span className="ty-u12-caps">Reports</span>
        </div>
        <div>
          <span className="ty-compare-label">12 on 16 · a grid&apos;s day names, a legend, an option&apos;s second line</span>
          <span className="ty-u12-16">Mon Tue Wed Thu Fri</span>
        </div>
        <div>
          <span className="ty-compare-label">11 · a history row&apos;s number and time</span>
          <span className="ty-u11">12 · 9:41 AM</span>
        </div>
      </div>
      <Table
        className="gd-api"
        columns={ [
          { dataKey: 'size', title: 'Size' },
          { dataKey: 'use', title: 'What may use it' },
          { dataKey: 'where', title: 'Where it is today' },
        ] }
        data={ [
          { key: 1, size: '13 on 18', use: 'Help text and an error under a field.', where: 'TextField, DateField, TimeField, Checkbox' },
          { key: 2, size: '13 on 20', use: 'Values and code (the mono role); short words that float or index a page.', where: 'Text mono, Tooltip, Anchor, a small Avatar’s initials, a Menu section’s title with an icon' },
          { key: 3, size: '12 on 18', use: 'A count or a status in its own pill.', where: 'Badge, Tag' },
          { key: 4, size: '12 on 16', use: 'A group’s name in capitals; the heads and legend of a small grid; an option’s second line; a mini Button’s words; a Slider’s marks.', where: 'PageHeader eyebrow, a secondary Title, Menu and Select group names, Calendar, DateField, Heatmap, Select, ImageFallback small' },
          { key: 5, size: '11', use: 'Nothing new. A row’s number and time in a dense list.', where: 'HistoryList' },
        ] }
      />
      <p className="gd-p">
        In an app: reach for the part, and its small text comes with it. Where an app draws a field of its own, its help
        text is 13 on 18 in the muted colour, 4 under the box, as TextField&apos;s is. Nothing an app writes itself is
        under 12.
      </p>

      <h2 className="gd-h2">Lines on the Grid</h2>
      <p className="gd-p">
        Every line height is a multiple of 4: title 28, body 24, caption and mono 20. So a block of text is always a
        whole number of grid steps tall, and spacing below it stays on the grid. The faint lines are every 4px.
      </p>
      <div className="ty-grid">
        <Text as="p" variant="body">
          A paragraph in the body role: 16px type on a 24px line. Six grid steps per line, however many lines it runs to,
          so whatever comes after it starts on the grid too.
        </Text>
      </div>

      <h2 className="gd-h2">Text, Title or a paragraph?</h2>
      <Table
        className="gd-api"
        columns={ [
          { dataKey: 'use', title: 'For' },
          { dataKey: 'how', title: 'Use', render: (v) => <code>{ v }</code> },
        ] }
        data={ [
          { key: 1, use: 'A heading in the page outline (h1 to h6)', how: '<Title level={2}>' },
          { key: 2, use: 'A paragraph', how: '<Text as="p" variant="body">' },
          { key: 3, use: 'A label, note or table cell', how: '<Text variant="caption" tone="muted">' },
          { key: 4, use: 'A value: color, id, token', how: '<Text variant="mono">' },
          { key: 5, use: 'The one big headline', how: '<Text as="h1" variant="display">' },
          { key: 6, use: 'Words inside a line', how: '<Text> (a span), or just text' },
        ] }
      />
      <Example owner="Guide" code={ WHICH } codeOpen />

      <h2 className="gd-h2">A Card&apos;s Title, and Words People Wrote</h2>
      <ul className="gd-list">
        <li><strong>A card&apos;s title</strong> (a note, a run, a photo&apos;s name on its card): the body role at semibold,
          16px on a 24px line, <code>{ '<Text variant="body" weight="semibold">' }</code>. The title role (22px) is for
          panels and sections; on a card it shouts over the words under it.</li>
        <li><strong>Words people wrote</strong> (a note, a comment): the body role, 16px, never caption, at any size of
          card. They are what the card is for; a label beside them can be caption.</li>
        <li><strong>A list&apos;s items in a card</strong> (a checklist): <a href={ href('Components', 'Checkbox') }>Checkbox</a>&apos;s
          own size, 14px on a 20px line beside its 20px box, while the note&apos;s text beside them stays 16.</li>
      </ul>

      <h2 className="gd-h2">Fields on a Touch Screen</h2>
      <p className="gd-p">
        Everything you type in is 16px on a touch screen, whatever its size: under 16px, iPhone zooms the page in when a
        field takes focus. <a href={ href('Components', 'TextField') }>TextField</a> and{ ' ' }
        <a href={ href('Components', 'DateField') }>DateField</a> do it themselves; a field of your own needs{ ' ' }
        <code>{ '@media (pointer: coarse) { font-size: 1rem }' }</code>. A <a href={ href('Components', 'Select') }>Select</a> is a
        button, not a field you type in, so it keeps its size.
      </p>

      <h2 className="gd-h2">Bold, Italic, Underline</h2>
      <ul className="gd-list">
        <li><strong>Bold:</strong> <code>{ '<strong>' }</code> for words that matter (screen readers know). For a label's look, <code>weight="semibold"</code>.</li>
        <li><em>Italic:</em> <code>{ '<em>' }</code> for stress, sparingly. Not for whole paragraphs: long italic is hard to read.</li>
        <li><strong>Underline:</strong> only links. People read an underline as "I can click this", so don't underline anything else.</li>
        <li><s>Strikethrough:</s> <code>{ '<s>' }</code> for something replaced, like an old price.</li>
        <li><strong>Code:</strong> <code>{ '<code>' }</code> inside a line; <code>{ '<Text variant="mono">' }</code> for a value on its own.</li>
        <li><strong>Links:</strong> the <a href={ href('Components', 'Link') }>Link</a> component.</li>
      </ul>
      <Example owner="Guide" code={ EMPHASIS } codeOpen />
    </div>
  );
}
