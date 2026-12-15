import React from 'react';
import { Button, Icon } from '@nurvus/ui';
import Example from '../examples/Example';
import { href } from '../router';
// The drop helpers DropZone uses: only a drag that carries files counts, and `accept` sorts what lands.
import { sortDrop, watchDrop } from '../../../src/drop';
import './Guides.scss';
import './Patterns.scss';
import './AddSlot.scss';

// From FieldRun's shot list, option b (John, 14 Dec 2026, of "Upload Another" as a dashed "+" the size of the photo:
// "the PLUS style is really cool.. mark it as part of NURVUS... we may use this format later").

// Pictures for the example: drawn, so nothing loads from elsewhere.
const pic = (sky, ground, door) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'><rect width='44' height='44' fill='${sky}'/><rect y='30' width='44' height='14' fill='${ground}'/><rect x='15' y='10' width='14' height='24' fill='${door}'/></svg>`)}`;
const FRONT = pic('#c9b38f', '#7a6a52', '#553f2c');
const KITCHEN = pic('#b9c7cf', '#8a9aa3', '#e8e2d6');
const KITCHEN2 = pic('#d4ccbd', '#9c8f7a', '#6f8a99');

/**
 * The Add Slot, as this page draws it: a button 44 square, a dashed accent edge and a "+". It opens the file
 * picker; files dragged over it light it, and a drop adds them. `look` freezes a state for the drawings below.
 */
function AddSlot({ name, onFiles, onRefuse, accept = 'image/*', disabled = false }) {
  const ref = React.useRef(null);
  const input = React.useRef(null);
  const [over, setOver] = React.useState(false);
  // The latest props, read when the files land, so the listeners are added once (as DropZone does).
  const latest = React.useRef({ onFiles, onRefuse, accept, disabled });
  React.useEffect(() => { latest.current = { onFiles, onRefuse, accept, disabled }; });
  React.useEffect(() => watchDrop(ref.current, {
    over: setOver,
    disabled: () => latest.current.disabled,
    drop: (files) => {
      const { taken, refused } = sortDrop(files, latest.current.accept);
      if (taken.length > 0) latest.current.onFiles(taken);
      if (refused.length > 0 && latest.current.onRefuse) latest.current.onRefuse(refused);
    },
  }), []);
  const picked = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length > 0) onFiles(files);
  };
  return (
    <>
      <button
        ref={ ref }
        type="button"
        className="as-slot"
        data-over={ over && !disabled ? 'true' : undefined }
        disabled={ disabled }
        aria-label={ `Upload another for ${name}` }
        onClick={ () => input.current.click() }
      >
        <Icon name="add" size={ 20 } strokeWidth={ 2.4 } />
      </button>
      <input ref={ input } type="file" accept={ accept } multiple hidden tabIndex={ -1 } onChange={ picked } />
    </>
  );
}

/** One shot in a list: its pictures, the slot right after them, then its name and count. */
function Shot({ name, start = [], limit, first }) {
  const [pics, setPics] = React.useState(start);
  const pick = React.useRef(null);
  const [said, setSaid] = React.useState('');
  const full = limit !== undefined && pics.length >= limit;
  const add = (files) => {
    const room = limit === undefined ? files.length : Math.max(0, limit - pics.length);
    const urls = files.slice(0, room).map((f) => URL.createObjectURL(f));
    setPics((p) => [...p, ...urls]);
    setSaid(`${urls.length} added to ${name}${room < files.length ? `; ${files.length - room} more than ${limit} turned away` : ''}`);
  };
  const count = pics.length ? `${pics.length} photo${pics.length > 1 ? 's' : ''}${full ? ` · Full: ${limit} is the limit` : ''}` : 'No photos yet';
  return (
    <li className="as-shot">
      <div className="as-pics">
        { pics.map((src, i) => <img key={ src + i } className="as-thumb" src={ src } alt={ `${name}, photo ${i + 1}` } />) }
        { pics.length > 0 && (
          <AddSlot name={ name } disabled={ full } onFiles={ add } onRefuse={ (r) => setSaid(`${r.length} turned away: pictures only`) } />
        ) }
      </div>
      <div className="as-shot-words">
        <div><strong>{ name }</strong></div>
        <div>{ count }</div>
        <span className="as-said" role="status">{ said }</span>
      </div>
      { first && pics.length === 0 && (
        <>
          <Button type="secondary" size="small" icon="add" aria-label={ `Upload for ${name}` } onClick={ () => pick.current.click() }>Upload</Button>
          <input ref={ pick } type="file" accept="image/*" multiple hidden tabIndex={ -1 } onChange={ (e) => { const files = Array.from(e.target.files || []); e.target.value = ''; if (files.length > 0) add(files); } } />
        </>
      ) }
    </li>
  );
}

const STATES = [
  ['rest', 'Rest'],
  ['hover', 'Hover'],
  ['pressed', 'Pressed'],
  ['focus', 'Focus'],
  ['over', 'A File Over It'],
  ['disabled', 'Disabled'],
];

const MEASURES = [
  ['Size', '44 × 44', 'The thumbnail it follows, square. It is also a finger\'s 44 (Button\'s fingerTarget), so it needs no reach beyond what is drawn.'],
  ['Corners', '8', 'The thumbnail\'s ($--radius--8, as UploadCard\'s picture).'],
  ['Edge', '1, dashed', 'The accent (--nv-accent): blue in Apollo White, #8A89FA in Tokyo Neon. Dashed says "a place for one more", not "a picture".'],
  ['Fill', 'The page', '--nv-bg at rest; under the pointer the accent\'s wash (--nv-accent-soft), deeper while pressed.'],
  ['The +', '20, 2px line', 'Icon add at 20 in the accent, its line 2.4 on the 24 grid: 2px, as a Button\'s leading icon is drawn.'],
  ['Before it', '8', 'The last picture: one group, so 8 apart (Spacing, Same group).'],
  ['A file over it', '2, dashed', 'The edge goes to 2 and the wash comes in, as DropZone draws a zone with files over it.'],
  ['Disabled', '50%', 'The whole slot at half strength ($disabled-opacity), and it takes no drop.'],
];

const CODE = `<!-- The pictures and the slot: one group, 8 apart -->
<div class="shot-pictures">
  <img class="thumb" src="front-door-1.jpg" alt="Front door, photo 1">
  <button type="button" class="add-slot"
          aria-label="Upload another for Front door">
    <!-- Icon add, 20 -->
    <svg aria-hidden="true">…</svg>
  </button>
  <input type="file" accept="image/*" multiple hidden>
</div>

.add-slot {
  display: grid;
  place-items: center;
  /* the thumbnail's size and corners */
  width: 44px;
  height: 44px;
  border-radius: var(--radius--8);
  border: 1px dashed var(--nv-accent);
  background: var(--nv-bg);
  color: var(--nv-accent);
}
.add-slot:hover { background: var(--nv-accent-soft); }
/* pressed: the accent, 14%, over the wash */
.add-slot:active {
  background-image: linear-gradient(
    color-mix(in srgb, var(--nv-accent) 14%, transparent),
    color-mix(in srgb, var(--nv-accent) 14%, transparent));
}
.add-slot:focus-visible {
  outline: 2px solid var(--nv-accent);
  outline-offset: 2px;
}
/* a file dragged over it */
.add-slot[data-over] {
  border-width: 2px;
  background: var(--nv-accent-soft);
}
.add-slot:disabled { opacity: 0.5; cursor: not-allowed; }`;

/** A row of the six states, frozen, in one theme. */
function StateRow({ theme, title }) {
  return (
    <figure className="as-states" data-theme={ theme }>
      <figcaption>{ title }</figcaption>
      <div className="as-states-row">
        { STATES.map(([state, label]) => (
          <div key={ state } className="as-state">
            <div className="as-pics">
              <img className="as-thumb" src={ FRONT } alt="" />
              <span className="as-slot" data-look={ state } aria-hidden="true"><Icon name="add" size={ 20 } strokeWidth={ 2.4 } /></span>
            </div>
            <span>{ label }</span>
          </div>
        )) }
      </div>
    </figure>
  );
}

/** Patterns: the Add Slot, a dashed "+" the size of a thumbnail, right after the pictures it adds to. */
export default function AddSlotPage() {
  return (
    <div className="dx-page gd as">
      <h1 className="dx-page-title">Add Slot</h1>
      <p className="dx-lede">
        A dashed &ldquo;+&rdquo; the size of a thumbnail, right after the pictures it adds to: one more goes here, in
        the place the next one will appear. It is a button that opens the file picker, and a drop target of its own.
        From FieldRun&apos;s shot list (John, 14 Dec 2026: &ldquo;the PLUS style is really cool.. mark it as part of
        NURVUS... we may use this format later&rdquo;).
      </p>

      <h2 className="gd-h2">Try It</h2>
      <p className="gd-p">
        Press a &ldquo;+&rdquo; to choose pictures, or drag some from your computer onto it. Kitchen is full, so its slot
        is disabled. Back garden has no picture yet, so it has no slot: the first upload is a button with words.
      </p>
      <div className="as-demo">
        <ul className="as-list" aria-label="Shots">
          <Shot name="Front door" start={ [FRONT] } />
          <Shot name="Kitchen" start={ [KITCHEN, KITCHEN2] } limit={ 2 } />
          <Shot name="Back garden" first />
        </ul>
      </div>

      <h2 className="gd-h2">When to Use It</h2>
      <ul className="gd-list">
        <li><strong>After pictures that take more of the same:</strong> a shot&apos;s photos, a report&apos;s attachments, a gallery. The pictures say what the &ldquo;+&rdquo; adds, so it needs no words on the screen.</li>
        <li><strong>Where there is room beside them.</strong> On a desk, a row of pictures and its slot leave the name plenty of width (FieldRun: 402 wide on a 1440 screen).</li>
        <li><strong>Once there is a picture.</strong> The slot reads as &ldquo;another&rdquo; only next to the first one.</li>
      </ul>

      <h2 className="gd-h2">When Not To</h2>
      <ul className="gd-list">
        <li><strong>The first upload.</strong> With nothing beside it, a lone &ldquo;+&rdquo; doesn&apos;t say what it adds: use a <a href={ href('Components', 'Button') }>Button</a> with words (Upload, Take a Photo).</li>
        <li><strong>Where the name gets narrow.</strong> On a phone, the slot beside the photo took 52 from the row (44 and its 8): on an iPhone 16 (393 wide) FieldRun&apos;s shot name was left 129 wide, and &ldquo;Wide shot of the site&rdquo; wrapped to two lines. There, put Upload Another on its own line under the name, as a Button, or in the row&apos;s &ldquo;…&rdquo; menu.</li>
        <li><strong>Anything that is not a picture.</strong> A row in a table, a person, a note: a Button that says it (+ Add Row). The square is the picture&apos;s shape; it means &ldquo;one more of these&rdquo;.</li>
        <li><strong>Inside a <a href={ href('Components', 'DropZone') }>DropZone</a>.</strong> When the whole row takes a drop, leave the drop to the zone; the slot is then only the button.</li>
      </ul>

      <h2 className="gd-h2">Measurements</h2>
      <div className="dx-table-scroll gd-tiers-box">
        <table className="gd-tiers">
          <thead><tr><th>Part</th><th>Value</th><th>Why</th></tr></thead>
          <tbody>
            { MEASURES.map(([part, value, why]) => (
              <tr key={ part }><td><strong>{ part }</strong></td><td className="gd-value">{ value }</td><td className="gd-use">{ why }</td></tr>
            )) }
          </tbody>
        </table>
      </div>

      <h2 className="gd-h2">States, in Both Themes</h2>
      <p className="gd-p">
        Each state frozen, beside the thumbnail it follows, in a light theme and a dark one. The accent is the theme&apos;s
        own, so the slot is blue in Apollo White and violet in Tokyo Neon.
      </p>
      <StateRow theme="apollo-white" title="Apollo White (light)" />
      <StateRow theme="tokyo-neon" title="Tokyo Neon (dark)" />

      <h2 className="gd-h2">Keyboard and Screen Readers</h2>
      <ul className="gd-list">
        <li><strong>A real button.</strong> Tab reaches it after the pictures; Enter or Space opens the file picker. Its focus ring is the accent, 2 wide and 2 out.</li>
        <li><strong>It says what it adds, and to what.</strong> Screen readers hear &ldquo;Upload another for Front door, button&rdquo;: the name is <code>aria-label</code>, and the &ldquo;+&rdquo; is hidden from them. Every slot on a page has its own name, so a list of buttons tells them apart.</li>
        <li><strong>What happened is said.</strong> After a pick or a drop, a status line (on the page from the start, empty) says &ldquo;1 added to Front door&rdquo;, or what was turned away and why.</li>
        <li><strong>Disabled says why.</strong> A full shot&apos;s slot is disabled, so it leaves the Tab order, and the row says why in words (&ldquo;Full: 2 is the limit&rdquo;), not only by fading.</li>
        <li><strong>A drag is extra.</strong> Dropping files on it is a shortcut for a mouse; the button is the way for everyone else.</li>
      </ul>

      <h2 className="gd-h2">How to Build It</h2>
      <p className="gd-p">
        From NURVUS&apos;s parts: a <code>button</code> with <a href={ href('Components', 'Icon') }>Icon</a>{ ' ' }
        <code>add</code>, a hidden file input it clicks, and for the drop the same helpers DropZone uses (a drag that
        carries files, sorted by <code>accept</code>).
      </p>
      <Example owner="Guide" code={ CODE } mode="static" lang="text" />
    </div>
  );
}
