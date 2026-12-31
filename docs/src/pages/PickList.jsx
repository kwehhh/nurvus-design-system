import React from 'react';
import { Button, Callout, Checkbox, EmptyState, Layout, PICK_LIST, SegmentedControl, Tag, Text, TextField, pickListKey, pickListOrder, pickListShown } from '@nurvus/ui';
import { href } from '../router';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './Patterns.scss';

// From WordMe.sh's Linked Notes: one list a note's links are made in and taken away in.

const FEW = [
  { id: 'trip', title: 'Trip in March', text: 'Book the train before the 12th.' },
  { id: 'lake', title: 'By the lake', text: 'Swim before breakfast.', linked: true },
  { id: 'list', title: 'Packing list', text: 'Boots. A good umbrella.' },
  { id: 'ask', title: 'Things to ask the landlord before we sign', text: 'Is the heating included?', linked: true },
  { id: 'gift', title: 'Gift ideas', text: 'A film camera. The blue scarf.' },
  { id: 'old', title: 'Last year\u2019s plan', text: 'Moved to Trash on Monday.', linked: true, tag: 'In Trash' },
];
// 120 more, to show the 50 rows and the line under them.
const MANY = [...FEW, ...Array.from({ length: 120 }, (_, i) => ({ id: `n${i}`, title: `Meeting notes ${i + 1}`, text: 'Who came, what was said.' }))];

/** The list, working: a search, the rows, the line past 50, and the one action that says what it will do. */
function PickDemo() {
  const [size, setSize] = React.useState('few');
  const notes = size === 'few' ? FEW : size === 'many' ? MANY : [];
  // Ticked ones first, in the order made once, when the list opens: a row does not jump when it is ticked.
  const order = React.useMemo(() => pickListOrder(notes, (n) => !!n.linked), [notes]);
  const [query, setQuery] = React.useState('');
  const [ticked, setTicked] = React.useState(() => FEW.filter((n) => n.linked).map((n) => n.id));
  const [done, setDone] = React.useState('');
  const list = React.useRef(null);
  const start = () => { setTicked(notes.filter((n) => n.linked).map((n) => n.id)); setQuery(''); };
  React.useEffect(start, [notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const add = ticked.filter((id) => notes.some((n) => n.id === id && !n.linked)).length;
  const remove = notes.filter((n) => n.linked && !ticked.includes(n.id)).length;
  const words = add && remove ? 'Save Changes' : remove ? `Remove ${remove} ${remove > 1 ? 'Links' : 'Link'}` : add ? `Link ${add} ${add > 1 ? 'Notes' : 'Note'}` : 'Link a Note';
  const picked = add && remove ? `${add} to link, ${remove} to remove` : remove ? `${remove} to remove` : add ? `${add} to link` : '';
  const apply = () => { if (!add && !remove) return; setDone(`Done: ${add && remove ? picked : words}.`); start(); };
  const matching = order.filter((n) => n.title.toLowerCase().includes(query.trim().toLowerCase()));
  const shown = pickListShown(matching);
  return (
    <div className="pt-demos">
      <figure className="pt-demo">
        <div className="pt-demo-stage">
          <div style={ { width: '100%', maxWidth: 420, textAlign: 'start' } }>
            <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
              <SegmentedControl
                label="How many notes"
                size="small"
                value={ size }
                onChange={ setSize }
                options={ [{ value: 'few', label: '6 Notes' }, { value: 'many', label: '126 Notes' }, { value: 'none', label: 'No Notes' }] }
              />
              <div ref={ list } data-pick-list="" onKeyDown={ (e) => pickListKey(e, list.current, apply) }>
                <Layout display="flex" flexDirection="column" itemSpacing={ PICK_LIST.searchGap }>
                  { notes.length ? <TextField label="Search notes" hideLabel icon="search" placeholder="Search notes" autoComplete="off" value={ query } onChange={ (e) => setQuery(e.target.value) } /> : null }
                  { !notes.length ? (
                    <EmptyState icon="note" title="No notes yet">Write a second note, then link the two here.</EmptyState>
                  ) : !shown.rows.length ? (
                    <EmptyState icon="search" title="No notes match" />
                  ) : (
                    <Layout display="flex" flexDirection="column" itemSpacing={ PICK_LIST.rowGap } role="group" aria-label="Notes">
                      { shown.rows.map((n) => (
                        <Checkbox
                          key={ n.id }
                          label={ n.title }
                          hint={ n.text }
                          trailing={ n.linked ? <Tag size="small">{ n.tag || 'Linked' }</Tag> : undefined }
                          checked={ ticked.includes(n.id) }
                          onChange={ (on) => setTicked((was) => (on ? [...was, n.id] : was.filter((id) => id !== n.id))) }
                        />
                      )) }
                    </Layout>
                  ) }
                  { shown.more ? <Callout tone="info">{ `Showing ${shown.rows.length} of ${matching.length}. Search to find the rest.` }</Callout> : null }
                  { /* Always there, so the buttons do not move when it speaks. */ }
                  <Text id="pt-pick-change" tone="muted" variant="caption" style={ { textAlign: 'end' } }>{ add && remove ? picked : '\u00a0' }</Text>
                  <Layout display="flex" itemSpacing={ 8 } justifyContent="flex-end">
                    <Button type="secondary" onClick={ () => { start(); setDone(''); } }>Cancel</Button>
                    <Button type={ remove && !add ? 'danger' : 'primary' } disabled={ !add && !remove } aria-describedby="pt-pick-change" onClick={ apply }>{ words }</Button>
                  </Layout>
                </Layout>
                <span className="pt-said" role="status" aria-live="polite">{ picked }</span>
              </div>
              <Text tone="muted" role="status">{ done }</Text>
            </Layout>
          </div>
        </div>
        <figcaption><T>Tick and untick: the button says what it will do. Red when it only removes; when it adds and removes, Save Changes under a line that says both. Down and Up go from row to row; Enter applies</T></figcaption>
      </figure>
    </div>
  );
}

const MEASURES = [
  ['Search to rows', '12', 'Things that work together (Spacing): the search acts on the rows, and is not one of them.'],
  ['Row to row', '4', 'One group. A row with a second line is already two lines of words; 4 keeps the rows apart without a rule between them.'],
  ['Box to words', '8', 'Checkbox\u2019s own gap.'],
  ['Label to its Tag', '8', 'Checkbox\u2019s trailing: the Tag is about the row, so it sits with its name.'],
  ['A row, with a mouse', '20, or 40 with a second line', 'The label\u2019s 20 line; the second line is 16, 4 under it. Nothing is added: the whole row is the checkbox\u2019s label, so a press anywhere on it ticks.'],
  ['A row, on a touch screen', '44, or 48 with a second line', 'Every row is its words with 4 above and below, and at least a finger\u2019s 44: one line is centred in the 44, and two lines (a second line of text, or a name that wraps) make 48. The rows\u2019 words are 12 apart.'],
  ['Rows drawn', '50 at most', 'Then one line says how many there are and to search. A person with two thousand notes types a word; nobody scrolls two thousand rows.'],
  ['Rows to buttons', 'The window\u2019s own', 'In a Modal or a Sheet the buttons are its footer, which stays in view while the rows scroll.'],
];

/** Patterns: picking several from a list. A search, a row with a tick box for each thing, one action with the count. */
export default function PickListPage() {
  return (
    <div className="dx-page gd">
      <h1 className="dx-page-title">{ t('Picking Several from a List') }</h1>
      <p className="dx-lede"><T>
        A search, then a row with a tick box for each thing, then one action that says what it will do and to how many.
        For choosing several of a person&apos;s own things at once: the notes a note links to, the people who watch a
        run, the photos that go to a customer. From WordMe.sh&apos;s Linked Notes.
      </T></p>

      <h2 className="gd-h2"><T>Try It</T></h2>
      <p className="gd-p"><T>
        Two of these notes are linked already and one of those is in Trash. Tick a note to link it; untick a linked one
        to take its link away. Try 126 notes to see where the list stops, and No Notes for what it says when there is
        nothing to pick.
      </T></p>
      <PickDemo />

      <h2 className="gd-h2"><T>What It Is Made Of</T></h2>
      <ul className="gd-list">
        <li><T><strong>A search above the rows</strong>, with the keyboard in it when the list opens: a <a href={ href('Components', 'TextField') }>TextField</a> with the search icon and its label hidden. It filters as it is typed in. Leave it out when there is nothing to search.</T></li>
        <li><T><strong>A row for each thing: a <a href={ href('Components', 'Checkbox') }>Checkbox</a>.</strong> Its <code>label</code> is the thing&apos;s name, its <code>hint</code> a second line that helps tell two alike apart, and <code>trailing</code> a small <a href={ href('Components', 'Tag') }>Tag</a> for something about the row (Linked, In Trash). The whole row ticks. No rule between rows, and no row of buttons: a row does one thing.</T></li>
        <li><T><strong>What is ticked already comes first</strong>, then the rest in the order the person knows them from elsewhere. The order is made once, when the list opens: a row never moves as it is ticked, or the next press lands on another row.</T></li>
        <li><T><strong>A ticked row that is unticked keeps its Tag.</strong> Linked still says what the row is now; the button says what will happen to it.</T></li>
        <li><T><strong>One action, with the count</strong>, and Cancel before it (<a href={ href('Patterns', 'Actions') }>Actions</a>, rule 1). It says what the press will do: Link 2 Notes when it only adds, <code>primary</code>; Remove 1 Link when it only removes, <code>danger</code>. When it adds and removes it is a <code>primary</code> Save Changes, and a line above the buttons says both, the adding first: 2 to link, 1 to remove (Actions, rule 3). With nothing changed it is disabled and says what the list is for: Link a Note.</T></li>
        <li><T><strong>At most 50 rows</strong>, then one line: Showing 50 of 126. Search to find the rest. A long list is searched, not scrolled.</T></li>
        <li><T><strong>Two empty states</strong> (<a href={ href('Components', 'EmptyState') }>EmptyState</a>): nothing to pick at all says so and what to do first, with no search over it; a search with no match says No notes match, and the search stays.</T></li>
        <li><T><strong>A limit is said before it is hit.</strong> When only some more can be ticked, a line above the rows says how many; past it the action is disabled and the line says why.</T></li>
      </ul>

      <h2 className="gd-h2"><T>Where It Goes</T></h2>
      <p className="gd-p"><T>
        Over the thing it changes: a <a href={ href('Components', 'Modal') }>Modal</a> on a desk and a{ ' ' }
        <a href={ href('Components', 'Sheet') }>Sheet</a> on a phone, titled with what the list holds (Linked Notes). The
        rows scroll inside it and the two buttons are its footer, so the action and its count are always in view.
      </T></p>
      <p className="gd-p"><T>
        The line that says both (2 to link, 1 to remove) is the window&apos;s <code>footerNote</code>: one line above the buttons, in the footer, so it never scrolls away with the rows.
      </T></p>

      <h2 className="gd-h2"><T>When Not To</T></h2>
      <ul className="gd-list">
        <li><T><strong>One of several:</strong> radio buttons, an <a href={ href('Components', 'OptionCard') }>OptionCard</a> or a <a href={ href('Components', 'Select') }>Select</a>.</T></li>
        <li><T><strong>A setting that takes effect at once</strong> (notify me by email): a <a href={ href('Components', 'Switch') }>Switch</a> or a lone Checkbox, with no action to press.</T></li>
        <li><T><strong>Acting on rows of a table that is already on the page:</strong> tick boxes in the table, and the actions over it.</T></li>
        <li><T><strong>Fewer than about five things, all known:</strong> checkboxes in the form itself, no search, no window.</T></li>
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
      <p className="gd-p"><T>
        The numbers are in code as <code>PICK_LIST</code> (<code>rowGap</code>, <code>searchGap</code>, <code>most</code>),
        from Checkbox&apos;s <code>metrics.json</code>, in <code>@nurvus/ui</code> and <code>@nurvus/native</code>.
      </T></p>

      <h2 className="gd-h2"><T>Keyboard and Screen Readers</T></h2>
      <ul className="gd-list">
        <li><T><strong>The search has the keyboard first.</strong> Typing filters at once; nothing has to be pressed to start.</T></li>
        <li><T><strong>Down and Up go from row to row.</strong> Down from the search is the first row; Up from the first row is the search again. Tab works too, and after the last row reaches the buttons.</T></li>
        <li><T><strong>Space ticks</strong>, as on any checkbox. <strong>Enter applies</strong>, from the search or a row, when there is something to apply. <strong>Esc closes</strong> and changes nothing.</T></li>
        <li><T><strong>The rows are a group with a name</strong> (<code>role=&quot;group&quot;</code>, <code>aria-label</code>), each a real checkbox: its name is the label, then its Tag and its second line as the description.</T></li>
        <li><T><strong>What will happen is said as ticks change</strong>, in a status line that screen readers hear (2 to link, 1 to remove), since the button&apos;s words change out of their sight.</T></li>
        <li><T><strong>A phone has no arrow keys:</strong> each row is 44 tall under a finger, and the buttons stay in view.</T></li>
      </ul>

      <h2 className="gd-h2"><T>How to Build It</T></h2>
      <p className="gd-p"><T>
        There is no list component: it is a TextField, Checkboxes in a column and two Buttons, with three small helpers
        for what the list adds. <code>pickListOrder</code> puts the ticked rows first; <code>pickListShown</code> keeps
        it to 50 and says how many more match; <code>pickListKey</code>, on the list&apos;s <code>keydown</code>, moves
        between rows with Down and Up and applies with Enter. The code, in React and Respawn, is on the{ ' ' }
        <a href={ href('Components', 'Checkbox') }>Checkbox</a> page: A List to Pick Several From.
      </T></p>
    </div>
  );
}
