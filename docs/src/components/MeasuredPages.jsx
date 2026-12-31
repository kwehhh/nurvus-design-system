import React from 'react';
import { Anchor, Button, Layout, Menu, Text, Title } from '@nurvus/ui';
import Measured, { px } from './Measured';
import T, { tx } from '../i18n/T';

// The "Measured" section of a component's page (ComponentPage.jsx): the component drawn with its measures, every
// number read from the page as it renders, so spacing and sizes are written down and patterns stay predictable.

const code = (text) => <code>{ text }</code>;
// A measured number in a translated passage: a numbered part of it (<2/>), so the passage is the same whatever is measured.
const N = ({ v }) => v;

// --- Sheet ------------------------------------------------------------------------------------------------------------

// A phone's width: an iPhone 16, 393 (for FieldRun's Add Approver).
const PHONE = 393;

/**
 * Sheet's list of actions (variant="action") as FieldRun's Add Approver draws it: the handle, the title, two lines of
 * words, one of a note, Cancel. Sheet itself renders into <body> as a dialog, so this is its markup for side="bottom"
 * (Sheet.tsx: the handle, the head with a Title of level 2 and the Close, the body) under a parent saying
 * data-visible and data-variant, styled by Sheet.scss itself; only the page behind and its scrim are drawn here.
 */
function ActionSheet() {
  return (
    <div className="dx-measured-phone">
      <div className="dx-measured-behind">
        <Text as="p" variant="caption" tone="muted">1 of 2 Approved · 1 Waiting</Text>
        <Button type="ghost" icon="add">Add Approver</Button>
      </div>
      <div className="dx-measured-scrim" />
      <div className="dx-measured-sheet-at" data-visible="true" data-variant="action" data-side="bottom">
        <div className="nurvus sheet">
          <div className="sheet-handle" />
          <div className="sheet-head">
            <Title level={ 2 } className="sheet-title">Add Approver</Title>
            <Button type="ghost" tone="muted" icon="close" aria-label="Close" />
          </div>
          <div className="sheet-body">
            <Layout display="flex" flexDirection="column" itemSpacing={ 16 }>
              <Text as="p" variant="caption" tone="muted">They approve in the app, on the run&rsquo;s page. The run can be finished once everyone has.</Text>
              <Text as="p" variant="caption" tone="subtle">Everyone in the office approves this run already.</Text>
              <Button type="secondary" size="large">Cancel</Button>
            </Layout>
          </div>
        </div>
      </div>
    </div>
  );
}

function measureSheet(stage, box) {
  const sheet = stage.querySelector('.nurvus.sheet');
  const cs = getComputedStyle(sheet);
  const S = box(sheet);
  // Inside its 1px top line and side lines: where its padding starts (it has no line at its foot).
  const top = S.top + parseFloat(cs.borderTopWidth);
  const left = S.left + parseFloat(cs.borderLeftWidth);
  const right = S.right - parseFloat(cs.borderRightWidth);
  const foot = S.bottom - parseFloat(cs.borderBottomWidth);
  const handle = box(sheet.querySelector('.sheet-handle'));
  // The head: the title and the Close beside it; its height is the title's line (the Close reaches over and under it).
  const title = box(sheet.querySelector('.sheet-head'));
  const [words, note] = [...sheet.querySelectorAll('.sheet-body p')].map(box);
  const cancel = box(sheet.querySelector('.sheet-body .nurvus.button'));
  const x = left + 28;
  const gaps = [[top, handle.top], [handle.bottom, title.top], [title.bottom, words.top], [words.bottom, note.top], [note.bottom, cancel.top], [cancel.bottom, foot]];
  const marks = [
    ...[handle, title, words, note, cancel].map((b) => ({ kind: 'part', box: b })),
    ...gaps.map(([y1, y2]) => ({ kind: 'space', x, y1, y2 })),
    { kind: 'inset', y: cancel.top + cancel.height / 2, x1: left, x2: cancel.left },
    { kind: 'inset', y: cancel.top + cancel.height / 2, x1: cancel.right, x2: right },
    { kind: 'size', y1: handle.top, y2: handle.bottom, from: handle.right, label: `handle ${px(handle.height)} × ${px(handle.width)}`, short: `${px(handle.height)} × ${px(handle.width)}` },
    { kind: 'size', y1: title.top, y2: title.bottom, from: right, label: `head ${px(title.height)}`, short: px(title.height) },
    { kind: 'size', y1: words.top, y2: words.bottom, from: right, label: `text ${px(words.height)}`, short: px(words.height) },
    { kind: 'size', y1: note.top, y2: note.bottom, from: right, label: `text ${px(note.height)}`, short: px(note.height) },
    { kind: 'size', y1: cancel.top, y2: cancel.bottom, from: right, label: `Cancel ${px(cancel.height)}`, short: px(cancel.height) },
  ];
  const d = (a, b) => px(b - a);
  const rows = [
    { part: 'Above the handle', value: d(top, handle.top), from: <T>The sheet&apos;s padding at the top ({ code('.sheet') }), inside its 1px top line.</T> },
    { part: 'The handle', value: `${px(handle.height)} × ${px(handle.width)}`, from: <T>{ code('.sheet-handle') }: in border-strong, fully round. It says &ldquo;a sheet&rdquo;; it is drawn, not dragged.</T> },
    { part: 'Handle to the head', value: d(handle.bottom, title.top), from: <T>{ code('.sheet-handle') }&apos;s margin under it.</T> },
    { part: 'The head', value: px(title.height), from: <T>The title&apos;s line, 18 on 24, semibold ({ code('.sheet-head') }); the Close beside it keeps its 40 square, which reaches 8 over the row and 8 under it.</T> },
    { part: 'Head to what follows', value: d(title.bottom, words.top), from: <T>{ code('.sheet-head') }&apos;s margin under it: 16, as under a Modal&apos;s head.</T> },
    { part: 'The words', value: tx('{n} ({count} lines)').replace('{n}', px(words.height)).replace('{count}', Math.round(words.height / 20)), from: <T>Text caption (14 on 20) in text-muted; at this width, <N v={ Math.round(words.height / 20) } /> lines.</T> },
    { part: 'Between the parts', value: [d(words.bottom, note.top), d(note.bottom, cancel.top)].join(', '), from: <T>Spacing&apos;s 16, the next tier out: the words, the note and Cancel are parts of one task, not one group (a Layout column, itemSpacing 16).</T> },
    { part: 'The note', value: px(note.height), from: <T>Text caption (14 on 20) in text-subtle, one line.</T> },
    { part: 'Cancel', value: tx('{h} high, {w} wide').replace('{h}', px(cancel.height)).replace('{w}', px(cancel.width)), from: <T>Button large, a finger&apos;s size on a phone, across the sheet.</T> },
    { part: 'Under Cancel', value: d(cancel.bottom, foot), from: <T>The room under what a sheet holds, the same as at its sides (metrics.json bodyBelow), plus the phone&apos;s own inset under its home bar.</T> },
    { part: 'At each side', value: tx('{a} and {b}').replace('{a}', d(left, cancel.left)).replace('{b}', d(cancel.right, right)), from: <T>The sheet&apos;s padding at the sides, inside its 1px side lines.</T> },
    { part: 'The sheet', value: tx('{n} wide').replace('{n}', px(S.width)), from: <T>The screen&apos;s width here (a <N v={ PHONE } /> phone), up to 40rem (640) on a desk.</T> },
  ];
  return { marks, rows };
}

function SheetMeasured() {
  return (
    <Measured
      label="A list of actions on a 393 phone (FieldRun's Add Approver), measured"
      width={ PHONE }
      minScale={ 0.55 }
      gutter={ 132 }
      narrowGutter={ 68 }
      measure={ measureSheet }
    >
      <ActionSheet />
    </Measured>
  );
}

// --- Anchor -----------------------------------------------------------------------------------------------------------

const ANCHOR_ITEMS = [
  { href: '#mx-changes', label: 'Changes Requested' },
  { href: '#mx-approvals', label: 'Approvals' },
  { href: '#mx-sent-back', label: 'Photos Sent Back for Changes' },
  { href: '#mx-brief', label: 'Brief', level: 2 },
  { href: '#mx-location', label: 'Location' },
];
// About the width of a page's "On this page" column; enough that the third row wraps to two lines.
const ANCHOR_WIDTH = 200;

function measureAnchor(stage, box) {
  const nav = stage.querySelector('nav.anchor');
  const title = box(nav.querySelector('.anchor-title'));
  const body = box(nav.querySelector('.anchor-body'));
  const lis = [...nav.querySelectorAll('.anchor-list > li')];
  const rows = lis.map(box);
  const link = nav.querySelector('.anchor-link[data-active="true"]');
  const lit = box(link);
  const at = lis.indexOf(link.parentElement);
  const words = box(link.querySelector('.anchor-label'));
  const firstWords = box(lis[0].querySelector('.anchor-label'));
  const svg = nav.querySelector('svg.anchor-rail');
  const rail = box(svg);
  const k = rail.height / svg.viewBox.baseVal.height;
  const thumb = nav.querySelector('.anchor-thumb');
  const t = getComputedStyle(thumb);
  const dash = parseFloat(t.strokeDasharray);
  const from = -parseFloat(t.strokeDashoffset);
  const stroke = parseFloat(t.strokeWidth) * k;
  const p0 = thumb.getPointAtLength(from); const p1 = thumb.getPointAtLength(from + dash);
  // The bar as painted: its dash and the round ends (half its stroke past each end).
  const bar = { left: rail.left + p0.x * k - stroke / 2, top: rail.top + Math.min(p0.y, p1.y) * k - stroke / 2 };
  bar.width = stroke; bar.height = Math.abs(p1.y - p0.y) * k + stroke; bar.right = bar.left + bar.width; bar.bottom = bar.top + bar.height;
  const barMid = bar.top + bar.height / 2; const rowMid = lit.top + lit.height / 2;
  const line = parseFloat(getComputedStyle(nav.querySelector('.anchor-track')).strokeWidth) * k;
  const caps = [...nav.querySelectorAll('.anchor-cap')].map(box);
  const capMid = (c) => c.top + c.height / 2;
  const level = lis.findIndex((li) => li.style.getPropertyValue('--anchor-level') === '1');
  // Where the line runs beside a row: the point of its path level with the row's middle.
  const track = nav.querySelector('.anchor-track');
  const length = track.getTotalLength();
  const lineX = (r) => {
    const y = r.top + r.height / 2; let best = null;
    for (let s = 0; s <= length; s += 0.5) { const p = track.getPointAtLength(s); const d = Math.abs(rail.top + p.y * k - y); if (!best || d < best.d) best = { d, x: rail.left + p.x * k }; }
    return best.x;
  };
  const one = rows.find((r, i) => i !== at && r.height < 40) || rows[0];
  const last = rows[rows.length - 1];
  const lastWords = box(lis[lis.length - 1].querySelector('.anchor-label'));
  const marks = [
    { kind: 'part', box: lit },
    { kind: 'space', x: 110, y1: title.bottom, y2: body.top },
    { kind: 'inset', y: last.bottom + 6, x1: rail.left, x2: lastWords.left, below: true },
    ...rows.map((r, i) => ({ kind: 'size', y1: r.top, y2: r.bottom, from: r.right, label: px(r.height) + (i === at ? ' · two lines' : '') })),
    { kind: 'space', at: 44, y1: rows[0].bottom, y2: rows[1].top },
    // On the row's right, where its words don't reach: its padding there, as at its start.
    { kind: 'inset', y: lit.bottom - 7, x1: words.right, x2: lit.right },
    { kind: 'bar', box: bar },
    { kind: 'level', x1: bar.right + 2, x2: lit.right, y: barMid },
  ];
  if (level > 0) marks.push({ kind: 'inset', y: rows[level].top + rows[level].height / 2, x1: lineX(rows[level - 1]), x2: lineX(rows[level]) });
  const rowsOut = [
    { part: 'Title to the rows', value: px(body.top - title.bottom), from: <T>{ code('.anchor-title') }&apos;s margin under it.</T> },
    { part: 'A row of one line', value: px(one.height), from: <T>Its 20 line and 4 above and below ({ code('.anchor-link') }: min-height 1.75rem, padding 4 and 8). For a mouse; where a finger uses it, draw 40 and reach 44.</T> },
    { part: 'A row of two lines', value: px(rows[at].height), from: <T>A long title wraps to a second line, and ends in &ldquo;…&rdquo; after two; the rail is drawn from the rows as they are.</T> },
    { part: 'Between rows', value: px(rows[1].top - rows[0].bottom), from: <T>{ code('li + li') }&apos;s margin: it belongs to neither row, so a click there opens nothing (as the space between Menu&apos;s rows).</T> },
    { part: 'The rail to the words', value: px(firstWords.left - rail.left), from: <T>{ code('li') }&apos;s 1rem at the start, from the rail&apos;s left edge (the dots&apos; outer edge); the line itself runs <N v={ px(lineX(rows[0]) - rail.left) } /> in.</T> },
    ...(level > 0 ? [{ part: 'A level in', value: px(lineX(rows[level]) - lineX(rows[level - 1])), from: <T>Each level indents the row and the line 0.75rem; the line bends between them in the 2 between the rows.</T> }] : []),
    { part: 'The row reaches', value: tx('{a} and {b} past its words').replace('{a}', px(words.left - lit.left)).replace('{b}', px(lit.right - words.right)), from: <T>On either side ({ code('.anchor-link') }: margin -8, padding 8), so its washes have room and its words stay in line with the title.</T> },
    { part: 'The row being read', value: `${px(lit.width)} × ${px(lit.height)}`, from: <T>Rounded 8. No fill at rest: its words in the text colour, at the weight of every row, and the bar beside it. Under the pointer the text at 8%, pressed 14%, as every row and a ghost Button.</T> },
    { part: 'The bar', value: `${px(bar.width)} × ${px(bar.height)}`, from: Math.abs(barMid - rowMid) < 0.5
      ? <T>A dash of <N v={ px(dash) } /> ({ code('ANCHOR_BAR') }) with round ends, <N v={ px(stroke) } /> wide, in the accent; its middle level with the row&apos;s middle (dashed). It slides along the rail as you scroll.</T>
      : <T>A dash of <N v={ px(dash) } /> ({ code('ANCHOR_BAR') }) with round ends, <N v={ px(stroke) } /> wide, in the accent; its middle <N v={ px(barMid - rowMid) } /> off the row&apos;s middle (dashed). It slides along the rail as you scroll.</T> },
    { part: 'The line', value: tx('{n} wide').replace('{n}', px(line)), from: <T>In border-strong ({ code('.anchor-track') }).</T> },
    { part: 'The dots', value: tx('{n} across').replace('{n}', px(caps[0].width)), from: <T>One at each end of the line, <N v={ px(capMid(caps[0]) - rows[0].top) } /> inside the first row and <N v={ px(rows[rows.length - 1].bottom - capMid(caps[1])) } /> inside the last, in border-strong always: never lit.</T> },
  ];
  return { marks, rows: rowsOut };
}

function AnchorMeasured() {
  return (
    <Measured
      label="&ldquo;On this page&rdquo; with its third row being read, measured"
      width={ ANCHOR_WIDTH }
      scale={ 2 }
      gutter={ 128 }
      measure={ measureAnchor }
    >
      <Anchor id="measured-anchor" showTitle items={ ANCHOR_ITEMS } current="#mx-sent-back" updateHash={ false } />
    </Measured>
  );
}

// --- Menu -------------------------------------------------------------------------------------------------------------

// WordMe.sh's side menu row, drawn measured for the spacing guidelines. A medium Menu's current row and the row under
// it, as an app's side menu draws them (Menu.md, "An App's Side Menu"), with currentStyle="outline" so the row's own
// edge and corners show. Room around it for the numbers:
// 28 above, 24 at the start. Always at 2×: smaller, the numbers round the 16 icon cover each other. 160 wide, so on a
// 393 phone the whole row is in view and only the sizes in the margin scroll sideways, in the drawing's own box.
const MENU_WIDTH = 160;
const MENU_ROWS = [{ id: 'places', items: [
  { label: 'Notes', href: '#mx-notes', icon: 'note' },
  { label: 'Reminders', href: '#mx-reminders', icon: 'alarm' },
] }];
const stop = (href, event) => { if (event) event.preventDefault(); };

function MenuRows() {
  return (
    <div className="dx-measured-menu">
      <Menu size="medium" currentStyle="outline" current="#mx-notes" onNavigate={ stop } sections={ MENU_ROWS } />
    </div>
  );
}

function measureMenu(stage, box) {
  const lit = stage.querySelector('.menu-item[data-active="true"]');
  const next = box([...stage.querySelectorAll('.menu-item')].find((el) => el !== lit));
  const row = box(lit);
  const icon = box(lit.querySelector('.menu-item-icon'));
  const words = box(lit.querySelector('.menu-item-label'));
  const cs = getComputedStyle(lit);
  const r = parseFloat(cs.borderTopRightRadius);
  const end = parseFloat(cs.paddingRight);
  const edge = /inset/.test(cs.boxShadow) ? 1 : 0;
  const mid = row.top + row.height / 2;
  const iconX = icon.left + icon.width / 2;
  const wordsX = words.left + 64;
  const marks = [
    { kind: 'part', box: icon },
    { kind: 'part', box: { ...words, right: row.right - end, width: row.right - end - words.left } },
    { kind: 'space', x: iconX, y1: row.top, y2: icon.top },
    { kind: 'space', x: iconX, y1: icon.bottom, y2: row.bottom },
    { kind: 'space', x: wordsX, y1: row.top, y2: words.top },
    { kind: 'space', x: wordsX, y1: words.bottom, y2: row.bottom },
    { kind: 'inset', y: mid, x1: row.left, x2: icon.left, below: true },
    { kind: 'inset', y: mid, x1: icon.right, x2: words.left, below: true },
    { kind: 'inset', y: mid, x1: row.right - end, x2: row.right },
    { kind: 'inset', y: row.top - 8, x1: icon.left, x2: icon.right, label: `icon ${px(icon.width)}` },
    { kind: 'corner', box: row, r },
    { kind: 'size', y1: row.top, y2: row.bottom, from: row.right, label: `row ${px(row.height)}`, short: px(row.height) },
    { kind: 'size', y1: words.top, y2: words.bottom, from: row.right - end, at: 64, label: `line ${px(words.height)}`, short: px(words.height) },
    { kind: 'space', x: words.left + 24, y1: row.bottom, y2: next.top },
  ];
  const d = (a, b) => px(b - a);
  const rows = [
    { part: 'A row', value: tx('{n} tall').replace('{n}', px(row.height)), from: <T>{ code('size="medium"') }: a <N v={ px(words.height) } /> line and <N v={ d(row.top, words.top) } /> above and below. A small row is 28: 20 and 4.</T> },
    { part: 'Its corners', value: px(r), from: <T>The medium row&apos;s radius; a small row&apos;s is 6. A wider part takes the larger corner, a shorter one the smaller (Spacing).</T> },
    { part: 'Before the icon', value: d(row.left, icon.left), from: <T>The row&apos;s padding at its start in a side menu ({ code('0.625rem') }), so the icons line up with a heading&apos;s words.</T> },
    { part: 'The icon', value: `${px(icon.width)} × ${px(icon.height)}`, from: <T>{ code('.menu-item-icon') } in text-muted (the words lead), centred on the first line: <N v={ d(row.top, icon.top) } /> from the top and <N v={ d(icon.bottom, row.bottom) } /> from the foot on one line. A label that wraps keeps it at the top.</T> },
    { part: 'Icon to the words', value: d(icon.right, words.left), from: <T>The row&apos;s gap, Spacing&apos;s 8.</T> },
    { part: 'The words', value: tx('{n} line').replace('{n}', px(words.height)), from: <T>16 on 24, the body role.</T> },
    { part: 'After the words', value: px(end), from: <T>The row&apos;s padding at its end, so a long label stops short of the edge.</T> },
    { part: 'Between rows', value: d(row.bottom, next.top), from: <T>{ code('$menu-between') }: it belongs to neither row, so a click there opens nothing.</T> },
    { part: 'The current row', value: edge ? tx('its tint and a {n} edge').replace('{n}', edge) : tx('its tint and the bar'), from: <T>{ code('currentStyle="outline"') }: the accent at 24%, inset, so the row stays <N v={ px(row.height) } /> tall. The default, { code("'bar'") }, puts a small bar beside it instead.</T> },
  ];
  return { marks, rows };
}

function MenuMeasured() {
  return (
    <Measured
      label="A medium Menu's current row and the row under it (an app's side menu), measured"
      width={ MENU_WIDTH }
      scale={ 2 }
      minScale={ 2 }
      gutter={ 150 }
      narrowGutter={ 64 }
      measure={ measureMenu }
    >
      <MenuRows />
    </Measured>
  );
}

/** Components with a Measured section, by name. */
const MEASURED = { Sheet: SheetMeasured, Anchor: AnchorMeasured, Menu: MenuMeasured };
export default MEASURED;
