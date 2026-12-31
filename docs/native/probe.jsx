// The look probe's page (plan-nurvus-native, "drift checks" 2): every case drawn twice, side by side, in one React 19
// page: by @nurvus/ui (the web's parts and CSS) and by @nurvus/native (react-native-web). A browser script measures
// both (size, corners, fill, words' colour and type) and fails on any difference. ?theme=<id> picks the theme.
import React from 'react';
import { createRoot } from 'react-dom/client';
import * as Web from '@nurvus/ui';
import * as Native from '@nurvus/native';
import { View } from 'react-native';
import '@nurvus/ui/themes/all.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

const theme = new URLSearchParams(window.location.search).get('theme') || 'apollo-white';
document.documentElement.setAttribute('data-theme', theme);
document.documentElement.style.colorScheme = Native.themes[theme].mode;
document.body.style.background = Native.themes[theme].colors.bg;

const SIZES = ['extra-large', 'large', 'medium', 'small', 'mini'];
const TYPES = ['primary', 'secondary', 'outline', 'ghost', 'danger'];

/** A web Text as a paragraph, the block it is in a page (as="p"; a phone has no elements, so React Native has no as). */
const para = (L) => (L === Web ? { as: 'p' } : {});

/** A column `width` wide to draw a part in: the web's a <div>, React Native's a View (a part that fills its row fills a View). */
const column = (L, width, part, pad = 0) => (L === Web ? <div style={ { width, padding: `0 ${pad}px`, boxSizing: 'content-box' } }>{ part }</div> : <View style={ { width: width + 2 * pad, paddingHorizontal: pad } }>{ part }</View>);

/** Slider's cases: the docs' examples, 280 wide; deep, so the track, the fill, the thumb and every mark are compared. */
const SPACE = [0, 4, 8, 12, 16, 24, 32, 48, 64];
const px = (v) => `${v} px`;
const pct = (v) => `${v}%`;
const SLIDER_CASES = [
  ['Slider with its value', (L) => <L.Slider label="Volume" defaultValue={ 40 } showValue format={ pct } style={ { width: 280 } } />],
  ['Slider medium', (L) => <L.Slider label="Zoom" size="medium" defaultValue={ 70 } showValue style={ { width: 280 } } />],
  ['Slider disabled', (L) => <L.Slider label="Fade" disabled defaultValue={ 30 } showValue format={ pct } style={ { width: 280 } } />],
  ['Slider label beside', (L) => <L.Slider label="Size" labelPlacement="beside" defaultValue={ 50 } showValue style={ { width: 280 } } />],
  ['Slider label hidden', (L) => <L.Slider label="Divider" hideLabel defaultValue={ 25 } style={ { width: 280 } } />],
  ['Slider uneven steps, marks and the default', (L) => <L.Slider label="Card padding" steps={ SPACE } defaultValue={ 16 } marks marked={ 16 } showValue format={ px } style={ { width: 280 } } />],
  ['Slider uneven steps, medium, moved off the default', (L) => <L.Slider label="Gap" size="medium" steps={ SPACE } defaultValue={ 48 } marks marked={ 16 } style={ { width: 280 } } />],
  ['Slider marks of its own, wide words at the ends', (L) => <L.Slider label="Volume" defaultValue={ 70 } step={ 10 } marks={ [{ value: 0, label: 'Off' }, { value: 50 }, { value: 100, label: 'Full' }] } marked={ 70 } showValue format={ pct } style={ { width: 280 } } />],
  ['Slider marks, disabled', (L) => <L.Slider label="Stars" min={ 1 } max={ 5 } defaultValue={ 3 } marks disabled style={ { width: 280 } } />],
].map(([name, draw]) => [name, draw, { deep: true }]);
/** CardStrip's cards: a line, an app's fill, a tag, a faded one. */
const STRIP_CARDS = [
  { id: 'packing', title: 'Packing list', text: 'Passport, charger, the good shoes' },
  { id: 'flight', title: 'Flight details', text: 'Leaves 9:40, gate B22', fill: '#FFEFBA' },
  { id: 'hotel', title: 'Hotel', tag: 'Draft', text: 'Two nights near the station', fill: '#D8F7E8' },
  { id: 'budget', title: 'Budget', tag: 'In Trash', text: 'Gone in 12 days', faded: true },
];

/** WordMe.sh's six note colours (ColorSwatch). */
const NOTE_COLOURS = [
  { value: 'paper', name: 'Paper', color: '#FFFFFF' },
  { value: 'sun', name: 'Sun', color: '#FFEFBA' },
  { value: 'mint', name: 'Mint', color: '#D8F7E8' },
  { value: 'sky', name: 'Sky', color: '#D6EEFF' },
  { value: 'rose', name: 'Rose', color: '#FFDEEA' },
  { value: 'slate', name: 'Slate', color: '#F2F4F8' },
];

/** Menu's cases: the docs' sections (links, a divider, a nested group, one closed), sizes, the current page's two marks, actions. */
const PLACES = [
  { label: 'Notes', href: '#/notes', icon: 'note' },
  { label: 'Reminders', href: '#/reminders', icon: 'alarm' },
  { label: 'Archive', href: '#/archive', icon: 'archive' },
  { label: 'Trash', href: '#/trash', icon: 'delete' },
];
const LABELS = { title: 'Labels', collapsible: false, items: [
  { label: 'Groceries', href: '#/label/groceries', icon: 'tag' },
  { label: 'Quarterly planning notes and lists', href: '#/label/planning', icon: 'tag' },
  { label: 'Edit labels', href: '#/labels', icon: 'edit' },
] };
const ACCOUNT = [
  { title: 'Account', href: '#/account', items: [{ label: 'Profile', href: '#/account/profile' }, { label: 'Security', href: '#/account/security' }] },
  { title: 'Settings', items: [{ label: 'General', href: '#/settings/general' }, { label: 'Billing', href: '#/settings/billing' }, { label: 'Danger zone', href: '#/settings/danger', divider: true }] },
];
const menu = (L, props) => <L.Menu style={ { width: 260 } } onNavigate={ () => {} } { ...props } />;
// Deep (data-deep): the look probe measures inside them too, every run of words and painted rectangle (the rows, the
// current page's tint and mark, the guide lines, the dividers), past the outer box and the first words.
const MENU_CASES = ([
  // A count at a link's end (meta: WordMe.sh's labels, each with its count of notes): on every row, and
  // with showMeta="hover" at rest (kept in its place, unseen), one label long enough to wrap.
  ['Menu a count on each link', (L) => menu(L, { size: 'medium', current: '#/notes', sections: [{ id: 'places', items: PLACES.map((item, i) => ({ ...item, meta: [128, 3, 41, 0][i] })) }, { ...LABELS, items: LABELS.items.map((item, i) => (i < 2 ? { ...item, meta: [12, 7][i] } : item)) }] })],
  ['Menu a count on hover, at rest', (L) => menu(L, { showMeta: 'hover', current: '#/label/groceries', sections: [{ ...LABELS, items: LABELS.items.map((item, i) => (i < 2 ? { ...item, meta: [12, 7][i] } : item)) }] })],
  ['Menu navigation', (L) => menu(L, { current: '#/settings/billing', sections: ACCOUNT })],
  ['Menu chevron at the end', (L) => menu(L, { chevron: 'end', current: '#/settings/billing', sections: ACCOUNT })],
  ['Menu medium', (L) => menu(L, { size: 'medium', current: '#/notes', sections: [{ title: 'Notes', items: PLACES.map(({ icon, ...item }) => item) }] })],
  ['Menu side menu', (L) => menu(L, { size: 'medium', current: '#/notes', sections: [{ id: 'places', items: PLACES }, LABELS] })],
  ['Menu side menu, small', (L) => menu(L, { current: '#/reminders', sections: [{ id: 'places', items: PLACES }, LABELS] })],
  ['Menu labels, the first section', (L) => menu(L, { size: 'medium', current: '#/label/groceries', sections: [LABELS] })],
  ['Menu a label without icons', (L) => menu(L, { sections: [{ title: 'Projects', collapsible: false, items: [{ label: 'Website', href: '#/p/web' }, { label: 'App', href: '#/p/app' }] }] })],
  ['Menu current page outline', (L) => menu(L, { size: 'medium', currentStyle: 'outline', current: '#/notes', sections: [{ id: 'places', items: PLACES }] })],
  ['Menu nested groups', (L) => menu(L, { label: 'Docs', current: '#/c/select', sections: [{ title: 'Components', items: [
    { label: 'Button', href: '#/c/button' },
    { label: 'Forms', items: [{ label: 'Select', href: '#/c/select' }, { label: 'Inputs', href: '#/c/inputs', items: [{ label: 'Text field', href: '#/c/text-field' }, { label: 'Checkbox', href: '#/c/checkbox' }] }] },
    { label: 'Table', href: '#/c/table' },
  ] }] })],
  ['Menu a section closed', (L) => menu(L, { defaultOpen: { reports: false }, sections: [
    { title: 'Projects', items: [{ label: 'Website', href: '#/p/web' }, { label: 'App', href: '#/p/app' }] },
    { title: 'Reports', items: [{ label: 'Weekly', href: '#/r/week' }, { label: 'Monthly', href: '#/r/month' }] },
  ] })],
  ['Menu actions', (L) => menu(L, { label: 'Layer actions', sections: [
    { title: 'Edit', items: [{ label: 'Duplicate', onSelect: () => {} }, { label: 'Rename', onSelect: () => {} }, { label: 'Group', onSelect: () => {}, disabled: true }] },
    { title: 'Arrange', items: [{ label: 'Bring to front', onSelect: () => {} }, { label: 'Delete', onSelect: () => {}, divider: true }] },
  ] })],
  ['Menu actions with icons, choices and a count', (L) => menu(L, { label: 'Your account', sections: [
    { items: [{ label: 'Settings', icon: 'settings', onSelect: () => {} }, { label: 'Inbox', meta: '7', onSelect: () => {} }] },
    { title: 'Appearance', divider: true, items: [{ label: 'System', icon: 'contrast', checked: true, onSelect: () => {} }, { label: 'Light', icon: 'sun', checked: false, onSelect: () => {} }] },
  ] })],
  ['Menu actions, a choice first', (L) => menu(L, { size: 'medium', label: 'Sort', sections: [{ title: 'Sort by', items: [{ label: 'Newest', checked: true, onSelect: () => {} }, { label: 'Oldest', checked: false, onSelect: () => {} }] }] })],
]).map(([name, draw]) => [name, draw, { deep: true }]);

/**
 * LanguageSwitcher's cases (for johnyagiz.dev): the names, their dots, the current one's weight and bar,
 * looked inside (deep), with each language current, and a wrapped line.
 */
const LANGUAGES = [
  { code: 'en', name: 'English', href: '/' },
  { code: 'ja', name: '日本語', href: '/ja/' },
  { code: 'tr', name: 'Türkçe', href: '/tr/' },
];
const LANGUAGE_CASES = ([
  ['LanguageSwitcher English', (L) => <L.LanguageSwitcher languages={ LANGUAGES } current="en" />],
  ['LanguageSwitcher 日本語', (L) => <L.LanguageSwitcher languages={ LANGUAGES } current="ja" label="言語" />],
  ['LanguageSwitcher Türkçe', (L) => <L.LanguageSwitcher languages={ LANGUAGES } current="tr" label="Dil" />],
  ['LanguageSwitcher five, wrapped at 200', (L) => <L.LanguageSwitcher style={ { maxWidth: 200 } } languages={ [...LANGUAGES, { code: 'de', name: 'Deutsch', href: '/de/' }, { code: 'pt-BR', name: 'Português', href: '/pt-br/' }] } current="de" />],
]).map(([name, draw]) => [name, draw, { deep: true }]);

/**
 * ButtonGroup's cases: joined Buttons, looked inside (deep): each button's fill and its place, the outlines' shared
 * hairline. In a row that starts at its column's start, as a group sits beside a label.
 */
const group = (L, props, buttons) => <L.Layout display="flex" justifyContent="flex-start"><L.ButtonGroup role="group" aria-label="Time range" { ...props }>{ buttons(L) }</L.ButtonGroup></L.Layout>;
const BUTTON_GROUP_CASES = ([
  ['ButtonGroup, one chosen', (L) => group(L, {}, (P) => [['Day', 'secondary'], ['Week', 'primary'], ['Month', 'secondary']].map(([label, type]) => <P.Button key={ label } type={ type }>{ label }</P.Button>))],
  ['ButtonGroup small, outlines that meet', (L) => group(L, {}, (P) => [['7 days', 'primary'], ['30 days', 'outline'], ['90 days', 'outline']].map(([label, type]) => <P.Button key={ label } size="small" type={ type }>{ label }</P.Button>))],
  ['ButtonGroup of icons', (L) => group(L, {}, (P) => ['add', 'copy', 'eye'].map((icon) => <P.Button key={ icon } type="secondary" icon={ icon } aria-label={ icon } />))],
  ['ButtonGroup of one', (L) => group(L, {}, (P) => <P.Button type="secondary">Unlock</P.Button>)],
]).map(([name, draw]) => [name, draw, { deep: true }]);

/** PageHeader's cases, looked inside (deep): the eyebrow, the title in display type, the description, the button's place, what is under it. */
const PAGE_HEADER_CASES = ([
  ['PageHeader, a report', (L) => <L.PageHeader eyebrow="Reports" title="Who's visiting" description="Last updated Wed, Dec 17, 9:00 AM" actions={ <L.Button size="small" type="secondary">Every request</L.Button> }><L.SegmentedControl label="Period" defaultValue="30" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }] } /></L.PageHeader>],
  ['PageHeader, just the title', (L) => <L.PageHeader title="Settings" style={ { width: 420 } } />],
  ['PageHeader in a page, level 2, two buttons', (L) => <L.PageHeader level={ 2 } title="Team" description="Who can see this board." actions={ <><L.Button size="small" type="secondary">Export</L.Button><L.Button size="small" icon="add">Invite</L.Button></> } />],
]).map(([name, draw]) => [name, draw, { deep: true }]);

/**
 * Calendar's cases, 420 wide (a month) and 300 (a week): the month's name, the two buttons, the height its weeks make,
 * the key. Its days are compared by its height and by eye: the web's are table cells whose lines collapse, React
 * Native's views that each draw two of their sides.
 */
const DUE = { '2026-12-03': { count: 1 }, '2026-12-08': { count: 2, label: '2 runs due' }, '2026-12-14': { count: 3, tone: 'danger', label: '3 runs due, 1 overdue' }, '2026-12-24': { count: 12 } };
const CALENDAR_CASES = [
  ['Calendar, a month with counts', (L) => <L.Calendar style={ { width: 420 } } locale="en-US" month="2026-12" today="2026-12-17" value="2026-12-08" marks={ DUE } />],
  ['Calendar, a month with a key', (L) => <L.Calendar style={ { width: 420 } } locale="en-US" month="2026-02" today="2026-12-17" marks={ {} } legend={ { count: 'Due', danger: 'Overdue' } } />],
  ['Calendar, a week', (L) => <L.Calendar style={ { width: 300 } } locale="en-US" view="week" month="2026-12-17" today="2026-12-17" marks={ DUE } />],
  ['Calendar auto, too narrow for a month', (L) => <L.Calendar style={ { width: 300 } } locale="en-US" month="2026-12-17" today="2026-12-17" legend={ { count: 'Due' } } />],
];

/** Anchor's cases, 220 wide, looked inside (deep): each row's words and place, the title; the rail is an svg of the same size. */
const SECTIONS = [
  { href: '#probe-overview', label: 'Overview' },
  { href: '#probe-install', label: 'Install' },
  { href: '#probe-npm', label: 'With npm', level: 2 },
  { href: '#probe-cdn', label: 'From a CDN, with no build step at all', level: 2 },
  { href: '#probe-props', label: 'Props' },
];
const ANCHOR_CASES = ([
  ['Anchor, the second row being read', (L) => <L.Anchor style={ { width: 220 } } items={ SECTIONS } current="#probe-install" />],
  ['Anchor with its title, a nested row being read', (L) => <L.Anchor style={ { width: 220 } } showTitle items={ SECTIONS } current="#probe-cdn" />],
  ['Anchor, left to itself', (L) => <L.Anchor style={ { width: 220 } } items={ SECTIONS } />],
  ['Anchor, one level', (L) => <L.Anchor style={ { width: 220 } } title="In this guide" items={ SECTIONS.filter((s) => !s.level) } current="#probe-props" />],
]).map(([name, draw]) => [name, draw, { deep: true }]);

/** Tooltip's cases: the control it wraps keeps its place and size. The bubble shows on a pointer or a focus (looked at by the gate's own steps, not here). */
const TOOLTIP_CASES = [
  ['Tooltip on a button', (L) => <L.Tooltip id={ `probe-tip-${L === Web ? 'web' : 'native'}` } content="Bold" shortcut={ ['⌘', 'B'] }><L.Button type="secondary" icon="edit">Bold</L.Button></L.Tooltip>],
  ['Tooltip above, at the start', (L) => <L.Tooltip id={ `probe-tip-top-${L === Web ? 'web' : 'native'}` } placement="top" align="start" content="Copy the link to this run"><L.Button type="secondary">Copy link</L.Button></L.Tooltip>],
];

/**
 * Timeline's cases, in a box 420 wide: its size, its first words and their place. Not looked inside: the web draws its
 * dots, its line and a day's rule with CSS alone (::before, ::after), which have no element to measure; every line of
 * words was compared when the part was written, and the dots and lines are by eye. The feed with its link is in a box
 * of a set height: the web's link, an inline box on a 24 line, leaves 1 under itself, which is not copied.
 */
const AT = new Date(2026, 11, 17, 15, 0).getTime();
const FEED = [
  { date: new Date(2026, 11, 15, 9, 0), title: 'Version 0.4 is out: a Timeline with a thread, and a Calendar', href: '#probe-0-4' },
  { date: new Date(2026, 11, 3, 9, 0), title: 'Nine themes' },
  { date: 'Last spring', title: 'The first sketch' },
];
const THREAD = [
  { date: new Date(2026, 11, 16, 9, 12), author: 'Dana Whitfield', title: 'Can you get the north side before the scaffolding comes down?' },
  { date: new Date(2026, 11, 16, 13, 3), author: 'You', marked: true, title: 'On it. I will be there by two.' },
  { date: new Date(2026, 11, 16, 15, 40), author: 'You', event: true, marked: true, title: 'Photos sent' },
  { date: new Date(2026, 11, 17, 8, 5), author: 'Dana Whitfield', title: 'These are great, thank you.' },
  { date: new Date(2026, 11, 17, 8, 6), author: 'Dana Whitfield', event: true, title: 'Run approved' },
];
const TIMELINE_CASES = [
  ['Timeline, a feed', (L) => <div style={ { width: 420 } }><L.Timeline now={ AT } entries={ FEED } /></div>],
  ['Timeline, a feed with a link to the rest', (L) => <div style={ { width: 420, height: 240 } }><L.Timeline now={ AT } entries={ FEED } moreHref="#probe-changelog" moreLabel="View changelog" /></div>],
  ['Timeline, a thread over two days', (L) => <div style={ { width: 420 } }><L.Timeline now={ AT } variant="thread" entries={ THREAD } /></div>],
  ['Timeline, a thread of one', (L) => <div style={ { width: 420 } }><L.Timeline now={ AT } variant="thread" entries={ THREAD.slice(1, 2) } formatDay={ () => 'Yesterday' } formatDate={ () => 'just after one' } /></div>],
];

/**
 * Table's cases, 480 wide, every column of a set width (the web sizes a column by its words, React Native shares the
 * room: a width given says the same to both): the frame, the header's words and their place, the height its rows make.
 */
const RUNS = [
  { key: 'a', site: 'Harbor Street', due: 'Dec 18', photos: 12 },
  { key: 'b', site: 'Mill Lane', due: 'Dec 19', photos: 4, children: [{ key: 'b1', site: 'North side', due: 'Dec 19', photos: 3 }, { key: 'b2', site: 'South side', due: 'Dec 19', photos: 1 }] },
  { key: 'c', site: 'Quarry Road', due: 'Dec 22', photos: 30 },
  { key: 'd', site: 'Alder Court', due: 'Dec 23', photos: 9 },
];
const wide = (width) => ({ style: { width } });
const TABLE_CASES = [
  ['Table, three columns', (L) => <div style={ { width: 480 } }><L.Table columns={ [{ dataKey: 'site', title: 'Site', ...wide(240) }, { dataKey: 'due', title: 'Due', ...wide(120) }, { dataKey: 'photos', title: 'Photos', ...wide(120) }] } data={ RUNS.map(({ children, ...row }) => row) } /></div>],
  ['Table that sorts, sorted by its second column', (L) => <div style={ { width: 480 } }><L.Table sort={ { dataKey: 'photos', reverse: false } } columns={ [{ dataKey: 'site', title: 'Site', sortable: true, ...wide(240) }, { dataKey: 'photos', title: 'Photos', sortable: true, sortFirst: 'descending', ...wide(240) }] } data={ RUNS.map(({ children, ...row }) => row) } /></div>],
  ['Table, own sort', (L) => <div style={ { width: 480 } }><L.Table columns={ [{ dataKey: 'site', title: 'Site', sortable: true, ...wide(240) }, { dataKey: 'photos', title: 'Photos', sortable: true, sortFirst: 'descending', ...wide(240) }] } data={ RUNS.map(({ children, ...row }) => row) } /></div>],
  ['Table with bars, a limit and a footer', (L) => <div style={ { width: 480 } }><L.Table limit={ 3 } footer={ [{ site: 'Total', photos: 55 }] } columns={ [{ dataKey: 'site', title: 'Site', bar: 'photos', ...wide(360) }, { dataKey: 'photos', title: 'Photos', ...wide(120) }] } data={ RUNS.map(({ children, ...row }) => row) } /></div>],
  ['Table with a row that opens', (L) => <div style={ { width: 480 } }><L.Table columns={ [{ dataKey: 'site', title: 'Site', ...wide(360) }, { dataKey: 'photos', title: 'Photos', ...wide(120) }] } data={ RUNS.slice(0, 2) } /></div>],
];

/**
 * Heatmap's cases, in boxes whose months come out a whole number of sevenths wide (the web's table gives a left-over
 * part of a pixel to its last column, and its rows take that column's height): three months with the days of the week
 * (662: 210 each), two in the middle size (the long name, no days of the week: 340, 162 each), one with its key (210).
 * Months under 144 wide (a phone's three: "Dec") were compared when the part was written: there the web keeps the long
 * name in the page, hidden, which the first-words check would read.
 */
const BUSY = { '2026-12-03': { count: 1 }, '2026-12-08': { count: 2, label: '2 runs due' }, '2026-12-14': { count: 3, tone: 'danger', label: '3 runs due, 1 overdue' }, '2026-12-17': { count: 5, label: '5 runs due' }, '2026-12-24': { count: 12 }, '2027-01-05': { count: 2 }, '2027-02-11': { count: 4 } };
const due = (n) => `${n} due`;
const HEATMAP_CASES = [
  ['Heatmap, three months', (L) => <div style={ { width: 662 } }><L.Heatmap locale="en-US" month="2026-12" today="2026-12-17" value="2026-12-08" marks={ BUSY } total={ due } /></div>],
  ['Heatmap, two months in the middle size', (L) => <div style={ { width: 338 } }><L.Heatmap locale="en-US" month="2026-12" months={ 2 } today="2026-12-17" marks={ BUSY } total={ due } legend={ { danger: 'Has one overdue', selected: 'Selected' } } /></div>],
  ['Heatmap, one month with its key', (L) => <div style={ { width: 210 } }><L.Heatmap locale="en-US" month="2026-12" months={ 1 } today="2026-12-17" marks={ BUSY } steps={ [1, 3] } emptyLabel="nothing due" legend={ {} } /></div>],
];

/** Each case: a name, what to draw with a library's parts, and { deep: true } to be looked inside too. */
const CASES = [
  ...TYPES.flatMap((type) => SIZES.map((size) => [`Button ${type} ${size}`, (L) => <L.Button type={ type } size={ size }>Save</L.Button>])),
  ...['accent', 'muted', 'danger'].map((tone) => [`Button ghost tone=${tone}`, (L) => <L.Button type="ghost" tone={ tone }>Save</L.Button>]),
  ['Button primary tone=ink', (L) => <L.Button tone="ink">Save</L.Button>],
  ['Button round', (L) => <L.Button shape="round">Save</L.Button>],
  ['Button icon and words', (L) => <L.Button icon="add">Add Photo</L.Button>],
  ['Button icon alone', (L) => <L.Button icon="add" aria-label="Add" />],
  ['Button disabled', (L) => <L.Button disabled>Save</L.Button>],
  // The outline: looked inside too, so its hairline (an inset shadow on the web, a view
  // in React Native) is drawn alike; with an icon, round, disabled.
  ['Button outline, its hairline', (L) => <L.Button type="outline">Save</L.Button>, { deep: true }],
  ['Button outline with an icon', (L) => <L.Button type="outline" icon="download">Download</L.Button>, { deep: true }],
  ['Button outline round, an icon alone', (L) => <L.Button type="outline" shape="round" icon="close" aria-label="Close" />, { deep: true }],
  ['Button outline disabled', (L) => <L.Button type="outline" disabled>Save</L.Button>],
  ['Button with a Badge', (L) => <L.Button type="secondary">In progress <L.Badge count={ 4 } /></L.Button>],
  ['Button primary with a Badge', (L) => <L.Button>Waiting <L.Badge count={ 2 } /></L.Button>],
  ...['neutral', 'accent', 'danger'].flatMap((tone) => [3, 120].map((count) => [`Badge ${tone} ${count}`, (L) => <L.Badge tone={ tone } count={ count } />])),
  ...['display', 'title', 'body', 'caption', 'mono'].map((variant) => [`Text ${variant}`, (L) => <L.Text { ...para(L) } variant={ variant }>Field photos</L.Text>]),
  ...['default', 'muted', 'subtle'].map((tone) => [`Text tone=${tone}`, (L) => <L.Text { ...para(L) } variant="body" tone={ tone }>Field photos</L.Text>]),
  ['Text weight=bold', (L) => <L.Text { ...para(L) } variant="body" weight="bold">Field photos</L.Text>],
  ['Icon', (L) => <L.Icon name="add" size={ 20 } />],
  // The parts the WordMe.sh app needs.
  ...['neutral', 'accent', 'success', 'warning', 'danger', 'info'].map((tone) => [`Tag ${tone}`, (L) => <L.Tag tone={ tone }>preview</L.Tag>]),
  // The large size (28 tall in both looks, 12 at the sides, corners 8) and the code look at both sizes.
  ['Tag large', (L) => <L.Tag size="large" tone="success">live</L.Tag>],
  ['Tag with an icon', (L) => <L.Tag icon="link">3</L.Tag>],
  ['Tag small with an icon', (L) => <L.Tag icon="link" size="small">2</L.Tag>],
  ['Tag code', (L) => <L.Tag variant="code">TypeScript</L.Tag>],
  ['Tag code large', (L) => <L.Tag size="large" variant="code">TypeScript</L.Tag>],
  ...['small', 'medium', 'large'].map((size) => [`Avatar ${size}`, (L) => <L.Avatar size={ size } name="Dana Reyes" />]),
  ['Progress with its label and value', (L) => <L.Progress label="Uploading photos" percent={ 40 } showValue />],
  ...['success', 'warning', 'critical'].map((status) => [`Progress ${status}`, (L) => <L.Progress label="Backup" status={ status } percent={ 88 } showValue />]),
  ...['small', 'large'].map((size) => [`Progress ${size}, label hidden`, (L) => <L.Progress size={ size } percent={ 50 } label="Storage" hideLabel />]),
  // Two colours and the highlighted bar: looked inside, so the bar's colour where it ends (under the fade)
  // and the value's colour and weight are compared; a status keeps its one colour.
  ['Progress two colours', (L) => <L.Progress label="TypeScript" fill="gradient" size="large" percent={ 72 } showValue />, { deep: true }],
  ['Progress highlighted', (L) => <L.Progress label="React" highlight size="large" percent={ 92 } showValue />, { deep: true }],
  ['Progress two colours, success keeps its own', (L) => <L.Progress label="Backup" fill="gradient" status="success" percent={ 100 } showValue />, { deep: true }],
  ['Checkbox', (L) => <L.Checkbox label="Email me a copy" />],
  ['Checkbox ticked', (L) => <L.Checkbox label="Email me a copy" checked onChange={ () => {} } />],
  ['Checkbox neither', (L) => <L.Checkbox label="Some shots chosen" indeterminate />],
  ['Checkbox with a hint', (L) => <L.Checkbox label="Email me a copy" hint="Sent to the address on your account." />],
  ['Checkbox with a Tag after the label', (L) => <L.Checkbox label="By the lake" hint="Swim before breakfast." trailing={ <L.Tag size="small">Linked</L.Tag> } checked onChange={ () => {} } />],
  ['Checkbox disabled', (L) => <L.Checkbox label="Can't change this one" checked disabled onChange={ () => {} } />],
  ['Checkbox see-through', (L) => <L.Panel title="Groceries"><L.Layout display="flex" flexDirection="column"><L.Checkbox label="Bread" seeThrough /></L.Layout></L.Panel>],
  ['Panel with a title', (L) => <L.Panel title="Field photos"><L.Text { ...para(L) } variant="body">12 shots from today.</L.Text></L.Panel>],
  ['Panel with a subtitle and actions', (L) => <L.Panel title="Storage" subtitle="Last 30 days" actions={ <L.Button size="small" type="secondary">Manage</L.Button> }><L.Text { ...para(L) } variant="body">2.1 GB of 5 GB</L.Text></L.Panel>],
  ['Panel with a caption', (L) => <L.Panel title="Backups" caption="Updated 2 minutes ago"><L.Text { ...para(L) } variant="body">All up to date.</L.Text></L.Panel>],
  ['Panel padding small', (L) => <L.Panel padding="small"><L.Text { ...para(L) } variant="body">A smaller card.</L.Text></L.Panel>],
  ['Panel padding none', (L) => <L.Panel padding="none" caption="Full bleed"><L.Text { ...para(L) } variant="body">Edge to edge.</L.Text></L.Panel>],
  // fill and onPress (WordMe.sh's note cards): the app's colour, solid and see-through; a card to press,
  // at rest, with its own controls inside (its press is drawn by nothing until hovered, pressed or focused).
  ['Panel fill, a note\'s colour', (L) => <L.Panel title="Groceries" fill="#FFEFBA"><L.Text { ...para(L) } variant="body">Milk, bread.</L.Text></L.Panel>, { deep: true }],
  ['Panel fill see-through, to press', (L) => <L.Panel title="Groceries" fill="rgba(255, 191, 0, 0.2)" onPress={ () => {} } actions={ <L.Button type="ghost" tone="muted" size="small" icon="pin" aria-label="Pin Groceries" /> }><L.Layout display="flex" flexDirection="column" itemSpacing={ 8 }><L.Checkbox label="Milk" checked /><L.Checkbox label="Bread" /></L.Layout></L.Panel>, { deep: true }],
  ...['small', 'medium', 'large'].map((size) => [`ImageFallback ${size}`, (L) => <L.ImageFallback size={ size } />]),
  ['ImageFallback icon only', (L) => <L.ImageFallback iconOnly />],
  ['ImageFallback with its own words', (L) => <L.ImageFallback label="Image not available (offline?)" />],
  ...['small', 'medium', 'large'].map((size) => [`ThemeSwatch ${size}`, (L) => <L.ThemeSwatch size={ size } theme="tokyo-neon" />]),
  ...['mini', 'small', 'medium', 'large', 'extra-large'].map((size) => [`ThemeToggle ${size}`, (L) => <L.ThemeToggle size={ size } dark={ false } />]),
  ['ThemeToggle night, its icons at 20', (L) => <L.ThemeToggle dark iconSize={ 20 } />],
  ['ThemeSwatch a fan of three', (L) => <L.ThemeSwatch size="large" theme={ ['apollo-white', 'paper', 'outworld'] } />],
  // ColorSwatch (WordMe.sh's note colours): looked inside (each dot, its edge, the chosen one's ring and tick).
  ['ColorSwatch, a note\'s colours', (L) => <L.ColorSwatch label="Note colour" defaultValue="sun" options={ NOTE_COLOURS } />, { deep: true }],
  ['ColorSwatch, dark colours with a white tick', (L) => <L.ColorSwatch label="Label colour" defaultValue="ink" options={ [{ value: 'violet', name: 'Violet', color: '#5B3FD9' }, { value: 'ink', name: 'Ink', color: '#1F2329' }] } />, { deep: true }],
  ['ColorSwatch, its own ink', (L) => <L.ColorSwatch label="Note colour" defaultValue="mint" options={ [{ value: 'mint', name: 'Mint', color: '#D8F7E8', ink: '#0F766E' }] } />, { deep: true }],
  // CardStrip: looked inside (each card, its edge and fill, its two lines, the tag), in a column wider and narrower than its cards.
  ['CardStrip, its cards', (L) => column(L, 720, <L.CardStrip label="Linked notes" items={ STRIP_CARDS } />, 16), { deep: true }],
  // Bled 16 into its column's padding: the first card still on the content's line. (Not more cards than fit: the web then draws an arrow, which a phone does not have.)
  // A control that stays, one action drawn on a card, a menu on a card (always drawn on a phone).
  ['CardStrip, a control that stays and one action', (L) => column(L, 720, <L.CardStrip label="Linked notes" pinned={ <L.Button size="small">Link a Note</L.Button> } items={ STRIP_CARDS.slice(0, 3).map((card) => ({ ...card, actions: [{ label: 'Remove' }] })) } />, 16)],
  ['CardStrip, a menu on each card', (L) => column(L, 720, <L.CardStrip label="Linked notes" items={ STRIP_CARDS.slice(0, 3).map((card) => ({ ...card, actions: [{ label: 'Move Earlier' }, { label: 'Move Later' }, { label: 'Remove' }] })) } />, 16)],
  ['CardStrip, bled 16', (L) => column(L, 720, <L.CardStrip label="Linked notes" bleed={ 16 } items={ STRIP_CARDS } />, 16), { deep: true }],
  ['CardStrip, a title alone, the current one, disabled', (L) => column(L, 520, <L.CardStrip label="Linked notes" items={ [{ id: 'a', title: 'Keys' }, { id: 'b', title: 'Moving day', text: 'Open now', current: true }, { id: 'c', title: 'Things to ask the landlord before signing', text: 'Can\'t be opened', disabled: true }] } />, 16), { deep: true }],
  ['OptionCard', (L) => <L.OptionCard title="I need work documented" description="Photos and notes for every job." />],
  ['OptionCard chosen', (L) => <L.OptionCard title="I need work documented" description="Photos and notes for every job." checked onChange={ () => {} } />],
  ['OptionCard chosen, outline', (L) => <L.OptionCard emphasis="outline" title="Weekly" checked onChange={ () => {} } />],
  ['OptionCard with an icon', (L) => <L.OptionCard icon="camera" title="Photos" />],
  ['OptionCard with a swatch', (L) => <L.OptionCard media={ <L.ThemeSwatch theme="paper" /> } title="Paper" checked onChange={ () => {} } />],
  ['OptionCard compact', (L) => <L.OptionCard compact icon="sun" title="Light" />],
  ['OptionCard compact, chosen', (L) => <L.OptionCard compact icon="moon" title="Dark" checked onChange={ () => {} } />],
  ['OptionCard disabled', (L) => <L.OptionCard title="Not yet" description="Opens next month." disabled />],
  ['TextField', (L) => <L.TextField label="Title" placeholder="Untitled note" />],
  ['TextField with a hint', (L) => <L.TextField label="Email" type="email" placeholder="you@example.com" hint="We only write about your account." />],
  ['TextField with an error', (L) => <L.TextField label="Email" type="email" defaultValue="me@" error="That email is missing its end." />],
  ['Button that opens, shut', (L) => <L.Button type="secondary" wings={ false }>Filters</L.Button>],
  ['Button that opens, open', (L) => <L.Button type="secondary" wings>Filters</L.Button>],
  ['Button that opens, alone', (L) => <L.Button type="ghost" wings={ false } { ...(L === Web ? { 'aria-label': 'Show the details' } : { accessibilityLabel: 'Show the details' }) } />],
  ['Button that opens, small with an icon', (L) => <L.Button size="small" type="outline" icon="calendar" wings={ false }>This week</L.Button>],
  ['TextField with a label action', (L) => column(L, 280, <L.TextField label="Password" type="password" labelAction={ { label: 'Forgot password?', onClick: () => {} } } />)],
  ['TextField with a unit at its end', (L) => column(L, 280, <L.TextField label="Radius" defaultValue="25" trailing={ <L.Text variant="caption" tone="muted">mi</L.Text> } />)],
  ['TextField of several lines with a button at its end', (L) => column(L, 280, <L.TextField multiline label="Message" hideLabel placeholder="Write a message" trailing={ <L.Button size="small" icon="arrow-up" { ...(L === Web ? { 'aria-label': 'Send' } : { accessibilityLabel: 'Send' }) } /> } />)],
  ['TextField search', (L) => <L.TextField label="Search notes" hideLabel icon="search" placeholder="Search notes" />],
  ...['small', 'large'].map((size) => [`TextField ${size}`, (L) => <L.TextField size={ size } label="Title" placeholder="Untitled note" />]),
  ['TextField round with a button', (L) => <L.TextField shape="round" label="Search notes" hideLabel icon="search" defaultValue="paper" action={ { icon: 'close', label: 'Clear the search', onClick: () => {} } } />],
  // A round field's sides are half its height at every size (16, 24 here), its button as far in as before.
  ...['small', 'large'].map((size) => [`TextField ${size} round with a button`, (L) => <L.TextField size={ size } shape="round" label="Search notes" hideLabel icon="search" defaultValue="paper" action={ { icon: 'close', label: 'Clear the search', onClick: () => {} } } />]),
  ['TextField password', (L) => <L.TextField type="password" label="Password" defaultValue="correct horse" />],
  ['TextField read only', (L) => <L.TextField readOnly label="Invite link" defaultValue="wordme.sh/join" />],
  ['TextField disabled', (L) => <L.TextField disabled label="Title" placeholder="Untitled note" />],
  ['TextField several lines', (L) => <L.TextField multiline label="Note" placeholder="Write something" />],
  // The quiet look (WordMe.sh's note title and checklist rows): no edge, no fill, at rest; with an error, its box.
  ['TextField quiet', (L) => <L.TextField variant="quiet" label="Title" defaultValue="Groceries" />, { deep: true }],
  ['TextField quiet, several lines', (L) => <L.TextField variant="quiet" multiline label="Note" placeholder="Write something" />, { deep: true }],
  ['TextField quiet with an error', (L) => <L.TextField variant="quiet" label="Item" defaultValue="" error="Write something, or remove the row." />, { deep: true }],
  // Menu (for the WordMe.sh app's side menu): 260 wide, so a long label wraps as in the docs.
  // The parts FieldRun has under the same names.
  ...BUTTON_GROUP_CASES,
  ...PAGE_HEADER_CASES,
  ...CALENDAR_CASES,
  ...ANCHOR_CASES,
  ...TOOLTIP_CASES,
  ...TIMELINE_CASES,
  ...TABLE_CASES,
  ...HEATMAP_CASES,
  ...MENU_CASES,
  ...LANGUAGE_CASES,
  // Slider (with uneven steps, marks and a marked value): 280 wide, its track, fill, thumb,
  // words and marks compared inside.
  ...SLIDER_CASES,
  // The WordMe.sh phone app's parts (step 2 of its plan). Link: alone in a sentence's Text, and inside one,
  // looked inside (where its words sit among the sentence's).
  ['Text with a Link', (L) => <L.Text { ...para(L) } variant="body"><L.Link href="#/Components/Link">Link on Me</L.Link></L.Text>],
  ['Text with a Link in a sentence', (L) => <L.Text { ...para(L) } variant="body">New here? <L.Link href="#/sign-up">Create an account</L.Link> to keep them.</L.Text>, { deep: true }],
  ['Text caption with a Link', (L) => <L.Text { ...para(L) } variant="caption" tone="muted">Remembered it? <L.Link href="#/sign-in">Sign in</L.Link></L.Text>, { deep: true }],
  // Its danger tone, not available, an icon before the words and the external mark after them.
  ['Text with a danger Link', (L) => <L.Text { ...para(L) } variant="body"><L.Link href="#/account" tone="danger">Delete Account</L.Link></L.Text>],
  ['Text with a disabled Link', (L) => <L.Text { ...para(L) } variant="body"><L.Link href="#/export" disabled>Export</L.Link></L.Text>],
  ['Text with an icon Link', (L) => <L.Text { ...para(L) } variant="body"><L.Link href="#/files" icon="download">Download</L.Link></L.Text>, { deep: true }],
  ['Text with an external Link', (L) => <L.Text { ...para(L) } variant="body"><L.Link href="https://example.com" external>Read the guide</L.Link></L.Text>, { deep: true }],
  // Callout: every tone, a title and an action, dismissible (its close button looked inside), a Link in its words. As
  // wide as the column: a maxWidth would differ by its padding and edge (34), as this page leaves the web's box
  // content-box (the docs and WordMe.sh make every box border-box, as React Native's are).
  ...['info', 'success', 'warning', 'danger'].map((tone) => [`Callout ${tone}`, (L) => <L.Callout tone={ tone }>Drafts are kept for 14 days on the Free plan.</L.Callout>]),
  ['Callout with a title and an action', (L) => <L.Callout tone="danger" title="Payment failed" action={ <L.Button type="secondary" size="small">Update Card</L.Button> }>Your card was declined. Pro stays on for 7 more days while you update it.</L.Callout>, { deep: true }],
  ['Callout dismissible', (L) => <L.Callout tone="info" onDismiss={ () => {} } dismissLabel="Dismiss">You're signed out. Sign in to sync your notes.</L.Callout>, { deep: true }],
  ['Callout with a Link', (L) => <L.Callout tone="warning" title="You're offline">Your changes stay on this device. <L.Link href="#/help">What syncs?</L.Link></L.Callout>, { deep: true }],
  // SegmentedControl (WordMe.sh's Note / List): the track, small with a choice that can't be taken, pills; looked inside
  // (the chosen one's card colour and ring, or its accent fill and edge).
  ['SegmentedControl', (L) => <L.SegmentedControl label="Group by" defaultValue="week" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }] } />, { deep: true }],
  ['SegmentedControl small, one disabled', (L) => <L.SegmentedControl size="small" label="Group by" defaultValue="day" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month', disabled: true }] } />, { deep: true }],
  ['SegmentedControl Note or List', (L) => <L.SegmentedControl label="Kind of note" value="list" onChange={ () => {} } options={ [{ value: 'note', label: 'Note' }, { value: 'list', label: 'List' }] } />, { deep: true }],
  ['SegmentedControl pills', (L) => <L.SegmentedControl variant="pills" label="Period" defaultValue="7" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: 'all', label: 'All time' }] } />, { deep: true }],
  ['SegmentedControl pills small', (L) => <L.SegmentedControl variant="pills" size="small" label="Period" defaultValue="30" options={ [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }] } />, { deep: true }],
  // Select (WordMe.sh's "Does not repeat"), closed: a value, the placeholder, medium, disabled. Each its own id (the web's).
  ['Select with a value', (L) => <L.Select id="probe-region" label="Region" value="eu-west" onChange={ () => {} } options={ [{ value: 'us-east', label: 'US East', description: 'Virginia' }, { value: 'eu-west', label: 'EU West', description: 'Ireland' }] } />],
  ['Select, nothing picked', (L) => <L.Select id="probe-size" label="Size" placeholder="Pick a size" options={ [{ value: 's', label: 'Small' }, { value: 'l', label: 'Large' }] } />],
  ['Select medium', (L) => <L.Select id="probe-repeat" size="medium" label="Repeat" defaultValue="none" options={ [{ value: 'none', label: 'Does not repeat' }, { value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }] } />],
  ['Select disabled', (L) => <L.Select id="probe-off" disabled label="Region" defaultValue="us-east" options={ [{ value: 'us-east', label: 'US East' }] } />],
  // DateField (WordMe.sh's reminder day): no day yet with a hint, a day at large, an error, small. Its box is TextField's.
  ['DateField, no day yet', (L) => <L.DateField label="Finish by" hint="Runners see it on the run." value="" onChange={ () => {} } />],
  ['DateField large, a day', (L) => <L.DateField label="Remind me on" size="large" value="2026-12-24" onChange={ () => {} } />],
  ['DateField with an error', (L) => <L.DateField label="Finish by" value="2026-11-02" error="That day has passed. Pick today or later." onChange={ () => {} } />],
  ['DateField small', (L) => <L.DateField label="From" size="small" value="2026-01-05" onChange={ () => {} } />],
  // TimeField (WordMe.sh's reminder time beside its day): no time yet with a hint, a time at large, an
  // error, small. Its box is TextField's, as DateField's.
  ['TimeField, no time yet', (L) => <L.TimeField label="Remind me at" hint="We send it to this device." value="" onChange={ () => {} } />],
  ['TimeField large, a time', (L) => <L.TimeField label="Remind me at" size="large" value="09:00" onChange={ () => {} } />],
  ['TimeField with an error', (L) => <L.TimeField label="Visit at" value="06:30" min="08:00" error="The office opens at 8:00 AM." onChange={ () => {} } />],
  ['TimeField small', (L) => <L.TimeField label="From" size="small" value="21:30" onChange={ () => {} } />],
  // The small parts FieldRun shares by name. Each in a 320 column, as a card's.
  // Divider: the hairline with its room, 16 apart, with a label at the start and in the middle.
  ['Divider', (L) => <L.Divider style={ { width: 320 } } />],
  ['Divider 16', (L) => <L.Divider spacing={ 16 } style={ { width: 320 } } />],
  ['Divider with a label', (L) => <L.Divider label="Thursday, December 4" style={ { width: 320 } } />],
  ['Divider, or', (L) => <L.Divider label="or" labelAlign="center" spacing={ 16 } style={ { width: 320 } } />],
  // Dashed, with an icon, set into the line (24 of rule first), and one that folds, open and folded.
  ['Divider dashed', (L) => <L.Divider variant="dashed" spacing={ 16 } style={ { width: 320 } } />],
  ['Divider with an icon', (L) => <L.Divider label="Files" icon="file" spacing={ 16 } style={ { width: 320 } } />],
  ['Divider inset, dashed', (L) => <L.Divider label="Mesh" labelAlign="inset" variant="dashed" spacing={ 16 } style={ { width: 320 } } />],
  ['Divider that folds, open', (L) => <L.Divider label="Mesh" labelAlign="inset" icon="link" collapsible spacing={ 16 } style={ { width: 320 } }><L.Layout display="flex"><L.Tag>By the lake</L.Tag></L.Layout></L.Divider>],
  ['Divider that folds, folded', (L) => <L.Divider label="Mesh" icon="link" collapsible defaultOpen={ false } spacing={ 16 } style={ { width: 320 } }><L.Layout display="flex"><L.Tag>By the lake</L.Tag></L.Layout></L.Divider>],
  // end: one small control after the rule, 8 from it, at the row's end; the row stays 20.
  ['Divider that folds, with an end', (L) => <L.Divider label="Mesh" labelAlign="inset" variant="dashed" icon="link" trailing="2" collapsible spacing={ 16 } style={ { width: 320 } } end={ <L.Button type="ghost" tone="muted" size="small" icon="add" aria-label="Link a Note" /> }><L.Layout display="flex"><L.Tag>By the lake</L.Tag></L.Layout></L.Divider>],
  ['Divider with a label and an end', (L) => <L.Divider label="Photos" spacing={ 16 } style={ { width: 320 } } end={ <L.Button type="ghost" size="small">Add</L.Button> } />],
  // Kbd: a shortcut of two caps, one key from children.
  ['Kbd shortcut', (L) => <L.Kbd keys={ ['⌘', 'K'] } />, { deep: true }],
  ['Kbd one key', (L) => <L.Kbd>Esc</L.Kbd>, { deep: true }],
  // Skeleton: every kind (the probe asks for less motion: the tint alone on both sides), a line at 60%, sizes of its own.
  ...['title', 'body', 'caption', 'eyebrow', 'button', 'button-large', 'field', 'tag', 'picture', 'face'].map((kind) => [`Skeleton ${kind}`, (L) => column(L, 320, <L.Skeleton kind={ kind } />), { deep: true }]),
  ['Skeleton a line at 60%', (L) => column(L, 320, <L.Skeleton width={ 60 } />), { deep: true }],
  ['Skeleton a button 160 wide', (L) => column(L, 320, <L.Skeleton kind="button" width="160px" />), { deep: true }],
  ['Skeleton a field at 60%', (L) => column(L, 320, <L.Skeleton kind="field" width={ 60 } />), { deep: true }],
  ['Skeleton a tag 80 wide', (L) => column(L, 320, <L.Skeleton kind="tag" width="80px" />), { deep: true }],
  ['Skeleton a face of 64', (L) => column(L, 320, <L.Skeleton kind="face" size={ 64 } />), { deep: true }],
  // EmptyState: the title alone; the icon, the words and the way out.
  ['EmptyState title alone', (L) => column(L, 320, <L.EmptyState title="No runs yet" />), { deep: true }],
  ['EmptyState', (L) => column(L, 320, <L.EmptyState icon="search" title="No runs match" action={ <L.Button type="secondary">Clear the Filters</L.Button> }>Try another word, or clear the filters to see every run.</L.EmptyState>), { deep: true }],
  ['EmptyState level 2', (L) => column(L, 320, <L.EmptyState icon="folder" title="Nothing here" level={ 2 }>Files you add show up here.</L.EmptyState>), { deep: true }],
  // SummaryRow: a plain row, an urgent one, one that leads somewhere (the web's onClick is a phone's onPress).
  ['SummaryRow', (L) => <L.SummaryRow label="Finished this week" value="12" style={ { width: 320 } } />, { deep: true }],
  ['SummaryRow urgent', (L) => <L.SummaryRow label="Waiting on you" value="3" urgent style={ { width: 320 } } />, { deep: true }],
  ['SummaryRow that leads somewhere', (L) => column(L, 320, <L.SummaryRow label="Open runs" value="7" { ...(L === Web ? { onClick: () => {} } : { onPress: () => {} }) } />, 8), { deep: true }],
  // NavToggle: the hamburger shut, open (a cross), its asymmetric lines; the sidebar icon shown and hidden.
  ['NavToggle', (L) => <L.NavToggle open={ false } />],
  ['NavToggle open', (L) => <L.NavToggle open />],
  ['NavToggle asymmetric', (L) => <L.NavToggle open={ false } lines="asymmetric" />],
  ['NavToggle sidebar, shown', (L) => <L.NavToggle open variant="sidebar" label="sidebar" />],
  ['NavToggle sidebar, hidden', (L) => <L.NavToggle open={ false } variant="sidebar" label="sidebar" />],
];

/**
 * Parts @nurvus/ui does not have yet (no web twin), so nothing to stand beside: drawn alone, in every theme, so a part
 * that throws fails the page. Checked by hand against the rules they follow (native/README.md).
 */
const NATIVE_ONLY = [
  ['Switch off', <Native.Switch label="Available for runs" />],
  ['Switch on', <Native.Switch label="Available for runs" checked onChange={ () => {} } />],
  ['Switch with a hint', <Native.Switch label="Email me a copy" hint="Sent when the run is approved." checked onChange={ () => {} } />],
  ['Switch alone', <Native.Switch label="Required" hideLabel />],
  ['Switch disabled', <Native.Switch label="Available for runs" disabled />],
  ['Collapse open', <Native.Collapse open><Native.Text variant="body">Approvers see the run before it is sent.</Native.Text></Native.Collapse>],
  ['Collapse shut', <Native.Collapse open={ false }><Native.Text variant="body">Not drawn.</Native.Text></Native.Collapse>],
];

/**
 * What a part is to a screen reader in a browser, and where a Badge stands: drawn by @nurvus/native alone, each read by
 * the browser script (probeNativeStateBadge.js) by name. react-native-web writes a part's aria-* props into the page and
 * leaves accessibilityState out, so a state said only that way is never heard in a browser.
 */
/**
 * A control whose tooltip is kept away while what it opens is open: a press turns `disabled` on, the next turns it
 * off. The control must stay the same element across the switch (it keeps its state and the focus).
 */
function TipSwitch({ L, id }) {
  const [open, setOpen] = React.useState(false);
  const press = L === Web ? { onClick: () => setOpen(!open) } : { onPress: () => setOpen(!open) };
  return <L.Tooltip id={ id } content="Your account" disabled={ open }><L.Button type="secondary" { ...press }>Account</L.Button></L.Tooltip>;
}

/**
 * A thread drawn again and again (a list that polls, a field typed in beside it). What an entry holds must be put up
 * once and kept: Counted writes how many times it was put up. Its third entry is something that happened with a box
 * under it; its fourth, something that happened with nothing more to say.
 */
function Counted() {
  const [times, setTimes] = React.useState(0);
  React.useEffect(() => { window.__nvPutUp = (window.__nvPutUp || 0) + 1; setTimes(window.__nvPutUp); }, []);
  return <View testID="own-timeline-held" style={ { height: 30 } }><Native.Text>{ 'Put up ' + times }</Native.Text></View>;
}
function ThreadAgain() {
  const [n, setN] = React.useState(0);
  return (
    <div style={ { width: 420 } }>
      <Native.Button type="secondary" onPress={ () => setN(n + 1) }>{ 'Draw again ' + n }</Native.Button>
      <Native.Timeline now={ AT } variant="thread" stacked={ false } entries={ [
        { id: 'a', date: new Date(2026, 11, 16, 9, 12), author: 'Dana Whitfield', title: <Counted />, testID: 'own-timeline-entry' },
        { id: 'b', date: new Date(2026, 11, 16, 9, 20), author: 'You', marked: true, title: 'On it.' },
        { id: 'c', date: new Date(2026, 11, 16, 9, 30), author: 'You · Photos sent', event: true, title: <View testID="own-timeline-under" style={ { height: 40, width: 80 } } />, testID: 'own-timeline-event-box' },
        { id: 'd', date: new Date(2026, 11, 16, 9, 40), author: 'Dana Whitfield · Run approved', event: true, title: null, testID: 'own-timeline-event-bare' },
        { id: 'e', date: new Date(2026, 11, 16, 9, 50), author: 'Dana Whitfield', title: 'Thank you.' },
      ] } />
    </div>
  );
}

/** Counts its presses, in words a script reads. */
function Presses({ L, size, id }) {
  const [n, setN] = React.useState(0);
  const press = L === Web ? { onClick: () => setN((v) => v + 1) } : { onPress: () => setN((v) => v + 1) };
  return (
    <div style={ { padding: '16px 0' } }>
      <L.Button size={ size } type="secondary" { ...press }>Save</L.Button>
      <span data-testid={ id }>{ n }</span>
    </div>
  );
}

/** A Button that opens and shuts: each press turns its wings. */
function Opens({ L, alone }) {
  const [open, setOpen] = React.useState(false);
  const press = L === Web ? { onClick: () => setOpen((v) => !v), 'aria-expanded': open, 'aria-label': alone ? 'Show the details' : undefined } : { onPress: () => setOpen((v) => !v), 'aria-expanded': open, accessibilityLabel: alone ? 'Show the details' : undefined };
  return <L.Button type="secondary" wings={ open } { ...press }>{ alone ? null : 'Details' }</L.Button>;
}

/** A Sheet that says each time it has finished closing. */
function SheetCloses({ L, id }) {
  const [open, setOpen] = React.useState(false);
  const [n, setN] = React.useState(0);
  const press = (fn) => (L === Web ? { onClick: fn } : { onPress: fn });
  return (
    <div>
      <L.Button type="secondary" { ...press(() => setOpen(true)) }>Open</L.Button>
      <span data-testid={ id }>{ n }</span>
      <L.Sheet visible={ open } title="Closes" id={ `${id}-sheet` } onClose={ () => setOpen(false) } onClosed={ () => setN((v) => v + 1) }>
        <L.Button type="secondary" { ...press(() => setOpen(false)) }>Done</L.Button>
      </L.Sheet>
    </div>
  );
}

/** A working Button, which counts the presses it must not get. */
function Busy({ L, id }) {
  const [n, setN] = React.useState(0);
  const press = L === Web ? { onClick: () => setN((v) => v + 1) } : { onPress: () => setN((v) => v + 1) };
  return (
    <div style={ { padding: '16px 0' } }>
      <L.Button type="secondary" loading { ...press }>Save</L.Button>
      <span data-testid={ id }>{ n }</span>
    </div>
  );
}

/** A square Button (an icon alone), with room round it, which counts its presses. */
function Square({ L, size, id }) {
  const [n, setN] = React.useState(0);
  const press = L === Web ? { onClick: () => setN((v) => v + 1), 'aria-label': 'Close' } : { onPress: () => setN((v) => v + 1), accessibilityLabel: 'Close' };
  return (
    <div style={ { padding: 16, display: 'flex', alignItems: 'center', gap: 24 } }>
      <L.Button size={ size } type="secondary" icon="close" { ...press } />
      <span data-testid={ id }>{ n }</span>
    </div>
  );
}

/** A field whose label action counts its presses. */
function LabelPress({ L, id }) {
  const [n, setN] = React.useState(0);
  return (
    <div style={ { width: 280 } }>
      <L.TextField label="Password" type="password" labelAction={ { label: 'Forgot password?', onClick: () => setN((v) => v + 1) } } />
      <span data-testid={ id }>{ n }</span>
    </div>
  );
}

const RING = 'rgb(1, 2, 3)';
const held = <View testID="held" style={ { width: 20, height: 20 } } />;
const OWN_CASES = [
  // A label that is not words is drawn as it is (a View in a Text does not draw on a phone), and fills a stretched row.
  ['label: Checkbox with a row', <div style={ { width: 320, display: 'flex', flexDirection: 'column' } }><Native.Checkbox accessibilityLabel="Storefront needs another shot" style={ { alignSelf: 'stretch' } } label={ <div data-row style={ { display: 'flex', gap: 8, alignItems: 'center' } }><span style={ { fontSize: 16, lineHeight: '24px' } }>Storefront</span><Native.Tag>New</Native.Tag></div> } /></div>],
  ['label: Checkbox with words', <Native.Checkbox label="Email me a copy" />],
  ['state: Checkbox off', <Native.Checkbox label="Email me a copy" />],
  ['state: Checkbox ticked', <Native.Checkbox label="Email me a copy" checked onChange={ () => {} } />],
  ['state: Checkbox neither', <Native.Checkbox label="Some shots chosen" indeterminate />],
  ['state: Checkbox disabled', <Native.Checkbox label="Can't change this one" checked disabled onChange={ () => {} } />],
  ['state: OptionCard chosen', <Native.OptionCard title="Daily" checked onChange={ () => {} } />],
  ['state: OptionCard not chosen', <Native.OptionCard title="Weekly" checked={ false } onChange={ () => {} } />],
  ['state: Slider disabled', <Native.Slider label="Fade" disabled defaultValue={ 30 } style={ { width: 280 } } />],
  ['state: Button busy', <Native.Button loading>Save</Native.Button>],
  ['state: Select shut', <Native.Select label="Sort" options={ [{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }] } defaultValue="new" />],
  ['state: DateField shut', <Native.DateField label="Due" />],
  ['state: TimeField shut', <Native.TimeField label="At" />],
  // A ring of the app's own colour: round a pinned badge, and round one on a picture; and the web's, the same prop.
  ['badge: ring, pinned', <Native.Badge count={ 2 } ring={ RING } testID="pill">{ held }</Native.Badge>],
  ['badge: ring, on a picture', <View style={ { width: 80, height: 60 } }><Native.Badge count={ 2 } more overlay ring={ RING } testID="pill" /></View>],
  ['badge: ring, pinned, web', <Web.Badge count={ 2 } ring={ RING } data-testid="pill"><Web.Icon name="add" size={ 20 } /></Web.Badge>],
  // In a row it stands at the row's middle: in a row that centres, and in one that says nothing.
  ['badge: in a row that centres', <View testID="row" style={ { flexDirection: 'row', alignItems: 'center', height: 40, gap: 8 } }><Native.Text variant="title">Runs</Native.Text><Native.Badge count={ 3 } testID="pill" /></View>],
  ['badge: in a row that says nothing', <View testID="row" style={ { flexDirection: 'row', height: 40, gap: 8 } }><Native.Text variant="title">Runs</Native.Text><Native.Badge count={ 3 } testID="pill" /></View>],
  // In a column it keeps its own width, at the start; in a column that centres, at the middle.
  ['badge: in a column', <View testID="row" style={ { width: 200 } }><Native.Badge count={ 3 } testID="pill" /></View>],
  ['badge: in a column that centres', <View testID="row" style={ { width: 200, alignItems: 'center' } }><Native.Badge count={ 3 } testID="pill" /></View>],
  // What a badge is pinned to stands where it would without one: at the middle of a box that centres, count or no count.
  ['badge: pinned in a box that centres', <View testID="row" style={ { width: 40, alignItems: 'center' } }><Native.Badge count={ 2 }>{ held }</Native.Badge></View>],
  ['badge: pinned, no count, in a box that centres', <View testID="row" style={ { width: 40, alignItems: 'center' } }><Native.Badge count={ 0 }>{ held }</Native.Badge></View>],
  ['badge: pinned in a row', <View testID="row" style={ { flexDirection: 'row', alignItems: 'center', height: 40 } }><Native.Badge count={ 2 }>{ held }</Native.Badge></View>],
  // The accent ring is a keyboard's: pressed with a mouse, a part draws none; reached with Tab, it draws it.
  ['focus: Button', <Native.Button type="secondary">Save</Native.Button>],
  ['focus: Checkbox', <Native.Checkbox label="Email me a copy" />],
  ['focus: NavToggle, the sidebar icon', <Native.NavToggle variant="sidebar" open={ false } />],
  ['focus: OptionCard', <Native.OptionCard title="Daily" />],
  ['focus: SegmentedControl', <Native.SegmentedControl label="Group by" defaultValue="week" options={ [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }] } />],
  ['focus: SummaryRow', <Native.SummaryRow label="Open runs" value="7" onPress={ () => {} } />],
  ['focus: ColorSwatch', <Native.ColorSwatch label="Note colour" defaultValue="sun" options={ NOTE_COLOURS } />],
  ['focus: Panel to press', <Native.Panel title="Groceries" onPress={ () => {} }><Native.Text variant="body">Bread</Native.Text></Native.Panel>],
  // A disabled Tooltip never shows, one that is showing goes at once, and the control stays the same element.
  ['tooltip: native, disabled', <Native.Tooltip id="own-tip-native-off" content="Never shown" disabled><Native.Button type="secondary">Quiet</Native.Button></Native.Tooltip>],
  ['tooltip: native, a press disables it', <TipSwitch L={ Native } id="own-tip-native-switch" />],
  ['tooltip: web, disabled', <Web.Tooltip id="own-tip-web-off" content="Never shown" disabled><Web.Button type="secondary">Quiet</Web.Button></Web.Tooltip>],
  ['tooltip: web, a press disables it', <TipSwitch L={ Web } id="own-tip-web-switch" />],
  // A Heatmap's bubble stays between the heatmap's own sides (what holds a heatmap may cut what passes them): a desk's width and a phone's.
  ['heatmap: native, 662 wide', <div style={ { width: 662 } }><Native.Heatmap locale="en-US" month="2026-12" today="2026-12-17" marks={ BUSY } total={ due } emptyLabel="nothing due" /></div>],
  ['heatmap: native, 320 wide', <div style={ { width: 320 } }><Native.Heatmap locale="en-US" month="2026-12" today="2026-12-17" marks={ BUSY } total={ due } emptyLabel="nothing due" /></div>],
  ['heatmap: web, 662 wide', <div style={ { width: 662 } }><Web.Heatmap locale="en-US" month="2026-12" today="2026-12-17" marks={ BUSY } total={ due } emptyLabel="nothing due" /></div>],
  // A thread keeps what its entries hold when it is drawn again; an entry can be named and found; something that happened
  // can hold a box under its line, or nothing; and a thread can say the time goes over who whatever the window's width.
  ['timeline: native, drawn again', <ThreadAgain />],
  ['timeline: native, stacked in a wide window', <div style={ { width: 420 } }><Native.Timeline now={ AT } variant="thread" stacked entries={ THREAD.slice(0, 2) } /></div>],
  ['timeline: native, the window decides', <div style={ { width: 420 } }><Native.Timeline now={ AT } variant="thread" entries={ THREAD.slice(0, 2) } /></div>],
  ['timeline: web, stacked in a wide window', <div style={ { width: 420 } }><Web.Timeline now={ AT } variant="thread" stacked entries={ THREAD.slice(0, 2) } /></div>],
  ['timeline: web, the window decides', <div style={ { width: 420 } }><Web.Timeline now={ AT } variant="thread" entries={ THREAD.slice(0, 2) } /></div>],
  // A Calendar's header takes something of the app's between the month's name and the two buttons; the name stays one line.
  ['calendar: native, a switch in its header', <Native.Calendar style={ { width: 300 } } locale="en-US" view="month" month="2026-09" today="2026-12-17" headerExtra={ <View testID="own-calendar-extra" style={ { width: 170, height: 32 } } /> } />],
  ['calendar: web, a switch in its header', <Web.Calendar style={ { width: 300 } } locale="en-US" view="month" month="2026-09" today="2026-12-17" headerExtra={ <span data-testid="own-calendar-extra" style={ { flex: 'none', width: 170, height: 32 } } /> } />],
  // An Icon takes a View's props on the box round its drawing.
  // The finger's reach in a browser (react-native-web has no hitSlop), a Button's wings, a Sheet's onClosed, a field's label action and what it holds at its end.
  // A working Button keeps the keyboard's focus and takes no press; a square Button reaches 44 on every side.
  ['busy: native', <Busy L={ Native } id="own-busy-native" />],
  ['busy: web', <Busy L={ Web } id="own-busy-web" />],
  ['square: native, medium', <Square L={ Native } size="medium" id="own-square-native-medium" />],
  ['square: native, small', <Square L={ Native } size="small" id="own-square-native-small" />],
  ['square: web, medium', <Square L={ Web } size="medium" id="own-square-web-medium" />],
  ['square: web, small', <Square L={ Web } size="small" id="own-square-web-small" />],
  ['reach: native, a medium button', <Presses L={ Native } size="medium" id="own-reach-medium" />],
  ['reach: native, a small button', <Presses L={ Native } size="small" id="own-reach-small" />],
  ['wings: native, with words', <Opens L={ Native } />],
  ['wings: native, alone', <Opens L={ Native } alone />],
  ['wings: web, with words', <Opens L={ Web } />],
  ['wings: web, alone', <Opens L={ Web } alone />],
  ['closed: native', <SheetCloses L={ Native } id="own-closed-native" />],
  ['closed: web', <SheetCloses L={ Web } id="own-closed-web" />],
  ['field: native, a label action', <LabelPress L={ Native } id="own-label-native" />],
  ['field: web, a label action', <LabelPress L={ Web } id="own-label-web" />],
  ['field: native, a unit at its end', <div style={ { width: 280 } }><Native.TextField label="Radius" defaultValue="25" trailing={ <View testID="own-trailing" style={ { width: 20, height: 16 } } /> } action={ { icon: 'close', label: 'Clear', onClick: () => {} } } /></div>],
  ['field: native, several lines, a button at its end', <div style={ { width: 280 } }><Native.TextField multiline label="Message" trailing={ <View testID="own-trailing" style={ { width: 32, height: 32 } } /> } /></div>],
  ['field: web, a unit at its end', <div style={ { width: 280 } }><Web.TextField label="Radius" defaultValue="25" trailing={ <span data-testid="own-trailing" style={ { display: 'block', width: 20, height: 16 } } /> } action={ { icon: 'close', label: 'Clear', onClick: () => {} } } /></div>],
  ['field: web, several lines, a button at its end', <div style={ { width: 280 } }><Web.TextField multiline label="Message" trailing={ <span data-testid="own-trailing" style={ { display: 'block', width: 32, height: 32 } } /> } /></div>],
  ['icon: native, named for a test', <Native.Icon name="calendar" testID="own-icon" />],
  ['heatmap: web, 320 wide', <div style={ { width: 320 } }><Web.Heatmap locale="en-US" month="2026-12" today="2026-12-17" marks={ BUSY } total={ due } emptyLabel="nothing due" /></div>],
];

/**
 * An app's own typefaces (NurvusProvider fonts): each case draws in them and says the family and weight it must end up
 * in. The browser's own families stand in for what an app loads with expo-font. Not compared with the web: checked alone.
 */
const PER_WEIGHT = { sans: { 400: 'Georgia', 600: 'Courier New' } };
const FONT_CASES = [
  ['one family per weight: body (400)', PER_WEIGHT, <Native.Text>Field photos</Native.Text>, 'Georgia', '400'],
  ['one family per weight: bold (700) takes the nearest, 600', PER_WEIGHT, <Native.Text weight="bold">Field photos</Native.Text>, 'Courier New', '400'],
  ['one family per weight: a Button label (500) takes 400, as CSS does', PER_WEIGHT, <Native.Button>Save</Native.Button>, 'Georgia', '400'],
  ['one family per weight: a Badge (600)', PER_WEIGHT, <Native.Badge count={ 3 } />, 'Courier New', '400'],
  ['one family for all weights: semibold keeps its weight', { sans: 'Times New Roman' }, <Native.Text weight="semibold">Field photos</Native.Text>, 'Times New Roman', '600'],
  ['sans given, mono left as NURVUS\'s', PER_WEIGHT, <Native.Text variant="mono">0.1.0</Native.Text>, 'JetBrains Mono', '400'],
];

/**
 * Cases that cover the screen (a Sheet or a Modal: over the page, in <body>), so they can't stand side by side: each
 * is drawn alone and open, ?screen=<name>&side=web|native, and the browser script measures the sheet or the modal
 * itself on each side (a Modal's footer too).
 */
const SCREEN_CASES = [
  ['Sheet', (L) => <L.Sheet visible title="Request changes"><L.Text { ...para(L) } variant="body">Tell the office what to change.</L.Text></L.Sheet>],
  ['Sheet of actions, no title', (L) => <L.Sheet visible variant="action" label="Photo actions"><L.Text { ...para(L) } variant="body">Share or delete this photo.</L.Text></L.Sheet>],
  ['Sheet from the right', (L) => <L.Sheet visible side="right" title="Notifications"><L.Text { ...para(L) } variant="body">Nothing new.</L.Text></L.Sheet>],
  ['Modal', (L) => <L.Modal visible title="Rename the board"><L.Text { ...para(L) } variant="body">Give it a name you will know it by.</L.Text></L.Modal>],
  ['Modal, small, no title', (L) => <L.Modal visible size="small" label="Keyboard shortcuts"><L.Text { ...para(L) } variant="body">N starts a note, / searches.</L.Text></L.Modal>],
  ['Modal, large', (L) => <L.Modal visible size="large" title="Request changes"><L.Text { ...para(L) } variant="body">Tell the office what to change.</L.Text></L.Modal>],
  // Its footer: Cancel, then the action, sharing its width, pinned at its foot.
  ['Modal with a footer', (L) => (
    <L.Modal visible size="small" title="Delete this note?" footer={ <><L.Button type="secondary">Keep It</L.Button><L.Button type="danger">Delete Note</L.Button></> }>
      <L.Text { ...para(L) } variant="body">It goes from every device you sign in on.</L.Text>
    </L.Modal>
  )],
];
const params = new URLSearchParams(window.location.search);
const screen = SCREEN_CASES.find(([name]) => name === params.get('screen'));

function Probe() {
  if (screen) {
    const [name, draw] = screen;
    return <Native.NurvusProvider theme={ theme }><div data-screen={ name }>{ draw(params.get('side') === 'native' ? Native : Web) }</div></Native.NurvusProvider>;
  }
  return (
    <Native.NurvusProvider theme={ theme }>
      { CASES.map(([name, draw, opts]) => (
        <div className="case" key={ name } data-case={ name } data-deep={ opts?.deep ? '' : undefined }>
          <div className="side" data-side="web">{ draw(Web) }</div>
          <div className="side" data-side="native"><Native.Layout>{ draw(Native) }</Native.Layout></div>
        </div>
      )) }
      { SCREEN_CASES.map(([name]) => <div key={ name } hidden data-screen-case={ name } />) }
      { NATIVE_ONLY.map(([name, part]) => (
        <div className="case" key={ name } data-native-only={ name }>
          <div className="side" style={ { width: 320 } }><Native.Layout>{ part }</Native.Layout></div>
        </div>
      )) }
      { OWN_CASES.map(([name, part]) => (
        <div className="case" key={ name } data-own-case={ name }>
          <div className="side" style={ { width: 320 } }>{ part }</div>
        </div>
      )) }
      { FONT_CASES.map(([name, fonts, part, family, weight]) => (
        <div className="case" key={ name } data-font-case={ name } data-family={ family } data-weight={ weight }>
          <Native.NurvusProvider theme={ theme } fonts={ fonts }>{ part }</Native.NurvusProvider>
        </div>
      )) }
    </Native.NurvusProvider>
  );
}

createRoot(document.getElementById('app')).render(<Probe />);
