import React from 'react';
import ReactDOM from 'react-dom';
import * as NurvusReact from '@nurvus/ui';
import * as NurvusRespawn from '@nurvus/ui/respawn';
import Example from '../examples/Example';
import { href } from '../router';
import T, { tx } from '../i18n/T';
import './Guides.scss';
import './RespawnGuide.scss';

// For the Playwright parity probe (.ai-assist/tools/nurvus-themes-playwright/probeRespawn.js):
// with ?probe in the address, both versions of the components are on window so
// it can render the React and the Respawn one with the same props.
if (typeof window !== 'undefined' && /[?&]probe\b/.test(window.location.search)) {
  window.__nurvusProbe = { React, ReactDOM, ui: NurvusReact, respawn: NurvusRespawn };
}

const INSTALL = `// npm install @nurvus/ui
import { Button, setTheme } from '@nurvus/ui/respawn';
import '@nurvus/ui/themes/tokyo-neon.css'; // only for a theme other than Apollo White

document.body.append(Button({ children: 'Hello, World!' }));
setTheme('tokyo-neon');`;

const SCRIPT = `<!-- dist/respawn.js from the @nurvus/ui package, served by your site -->
<script src="/js/respawn.js"></script>
<script>
  const { Button } = window.nurvusRespawn;
  document.body.append(Button({ children: 'Hello, World!' }));
</script>`;

// Without a bundler, only the parts a page uses (Respawn in pieces): dist/browser, copied by nurvus-vendor.
// No import map: every import inside the files is a relative path.
const PIECES = `<!-- npx -p @nurvus/ui nurvus-vendor --parts Button,Tag --out js/nurvus -->
<link rel="stylesheet" href="/js/nurvus/nurvus.css">
<script type="module">
  import { Button, Tag } from '/js/nurvus/nurvus.js';
  document.body.append(Button({ children: 'Hello, World!' }), Tag({ children: 'New' }));
</script>`;

const CSS_FILES = `// With a bundler
import '@nurvus/ui/nurvus.css';            // every component, and Apollo White
import '@nurvus/ui/themes/tokyo-neon.css'; // one more theme (themes/all.css has them all)`;

const CSS_LINKS = `<!-- Or in HTML: the same files, from dist/ in the package -->
<link rel="stylesheet" href="/css/nurvus.css">
<link rel="stylesheet" href="/css/themes/tokyo-neon.css">`;

const WITH_RESPAWN = `import Spawn, { Mount, Respawn } from '@nurvus/respawn';
import { Button, Panel, Tag } from '@nurvus/ui/respawn';

let status = Tag({ tone: 'neutral', children: 'Draft' });

const app = Spawn({
  className: 'app',
  children: [
    Panel({ title: 'Release', children: status }),
    Button({
      children: 'Publish',
      events: {
        click: () => {
          // Respawn's way to change the page: build a new element and swap it in.
          status = Respawn(status, Tag({ tone: 'success', children: 'Published' }));
        },
      },
    }),
  ],
});

Mount(document.body, app);`;

const UPDATE = `let bar = Progress({ percent: 20 });
app.append(bar);

bar = bar.update({ percent: 60 }); // the same as Respawn(bar, Progress({ percent: 60 }))
bar = bar.update({ percent: 100, status: 'success' });`;

// Each demo's code is what runs: the import line names what it uses, and
// `app` is the element it renders into.
export const DEMOS = [
  {
    name: 'Badge',
    about: 'A count after a label, and pinned to an icon. update({ count }) moves the number.',
    code: `import { Badge, Button, Icon, spawn } from '@nurvus/ui/respawn';

let count = 2;
let unread = Badge({ count, label: '2 unread messages', children: Icon({ name: 'tab-chats', size: 28 }) });

app.append(spawn({
  style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 24 },
  children: [
    Button({ type: 'secondary', children: ['In progress', Badge({ count: 4 })] }),
    unread,
    Button({ type: 'secondary', size: 'small', children: 'One More', onClick: () => {
      count += 1;
      unread = unread.update({ count, label: \`\${count} unread messages\` });
    } }),
  ],
}));`,
  },
  {
    name: 'TextField',
    about: 'A labelled field with a hint, an error and an action inside it. Read what was typed from its <input>.',
    code: `import { Button, spawn, TextField } from '@nurvus/ui/respawn';

const zip = TextField({ label: 'ZIP code', icon: 'map-pin', hint: 'Five digits.', style: { maxWidth: 280 } });
const check = Button({ type: 'secondary', children: 'Check It', onClick: () => {
  const value = zip.querySelector('input').value.trim();
  zip.update(/^\\d{5}$/.test(value) ? { error: undefined, value } : { error: 'Enter a 5-digit ZIP code, like 14607.', value });
} });

app.append(spawn({ style: { display: 'flex', alignItems: 'flex-start', gap: 8 }, children: [zip, check] }));`,
  },
  {
    name: 'Checkbox',
    about: 'A real checkbox, drawn. onChange gets the new value.',
    code: `import { Checkbox, Text } from '@nurvus/ui/respawn';

const said = Text({ tone: 'muted', children: 'Not agreed yet' });
app.append(
  Checkbox({ label: 'I agree to the terms', onChange: (on) => { said.textContent = on ? 'Agreed' : 'Not agreed yet'; } }),
  said,
);`,
  },
  {
    name: 'Switch',
    about: 'On or off, at once: a real checkbox that says it is a switch. onChange gets the new value.',
    code: `import { Switch, Text } from '@nurvus/ui/respawn';

const said = Text({ tone: 'muted', children: 'The grid is hidden' });
app.append(
  Switch({ label: 'Show the grid', onChange: (on) => { said.textContent = on ? 'The grid is showing' : 'The grid is hidden'; } }),
  said,
);`,
  },
  {
    name: 'Callout',
    about: 'A message in the flow of the page: the tone washes it, its icon leads, the words stay the text color. onDismiss adds a close button.',
    code: `import { Button, Callout } from '@nurvus/ui/respawn';

const note = Callout({
  tone: 'danger',
  title: 'Payment failed',
  children: 'Your card was declined. Pro stays on for 7 more days while you update it.',
  action: Button({ type: 'secondary', size: 'small', children: 'Update Card' }),
  onDismiss: () => note.remove(),
});
app.append(note);`,
  },
  {
    name: 'Avatar',
    about: 'A photo in a circle, or the initials.',
    code: `import { Avatar, spawn } from '@nurvus/ui/respawn';

app.append(spawn({
  style: { display: 'flex', alignItems: 'center', gap: 16 },
  children: [Avatar({ name: 'Dana Reyes', size: 'small' }), Avatar({ name: 'Kamil' }), Avatar({ name: 'Ana María de la Cruz', size: 'large' })],
}));`,
  },
  {
    name: 'ThemeSwatch',
    about: 'A theme, drawn small in its own colors. Several themes make a fan; label names it when no name is beside it.',
    code: `import { ThemeSwatch, spawn } from '@nurvus/ui/respawn';

app.append(spawn({
  style: { display: 'flex', alignItems: 'center', gap: 16 },
  children: [
    ThemeSwatch({ theme: 'paper' }),
    ThemeSwatch({ theme: 'newsprint' }),
    ThemeSwatch({ theme: ['paper', 'dopamine', 'newsprint'], label: 'Paper, Dopamine or Newsprint' }),
    ThemeSwatch({ theme: 'outworld', size: 'large', label: 'Outworld' }),
  ],
}));`,
  },
  {
    name: 'CardStrip',
    about: 'A row of small cards that slides sideways when they do not fit: a list, one Tab stop, the arrow keys move from card to card.',
    code: `import { CardStrip } from '@nurvus/ui/respawn';

app.append(CardStrip({
  label: 'Linked notes',
  items: [
    { id: 'packing', title: 'Packing list', text: 'Passport, charger' },
    { id: 'flight', title: 'Flight details', text: 'Leaves 9:40', fill: '#FFEFBA' },
    { id: 'hotel', title: 'Hotel', tag: 'Draft', text: 'Two nights' },
    { id: 'budget', title: 'Budget', tag: 'In Trash', text: 'Gone in 12 days', faded: true },
  ],
  onOpen: (id) => console.log(id),
}));`,
  },
  {
    name: 'NodeMap',
    about: 'A map of things joined by lines, drawn on one canvas: it lays itself out, shows more the closer you zoom, and a press on a node opens it.',
    code: `import { NodeMap } from '@nurvus/ui/respawn';

app.append(NodeMap({
  label: 'Map of 4 notes and 3 links. The list under it shows the same notes.',
  height: 280,
  nodes: [
    { id: 'trip', title: 'Trip ideas', color: '#FFD02D' },
    { id: 'lake', title: 'By the lake', color: '#008CFF' },
    { id: 'packing', title: 'Packing list' },
    { id: 'hotel', title: 'Hotel', color: '#00BF6E' },
  ],
  links: [{ from: 'trip', to: 'lake' }, { from: 'trip', to: 'packing' }, { from: 'trip', to: 'hotel', style: 'dashed' }],
  onOpen: (id) => console.log(id),
}));`,
  },
  {
    name: 'ColorSwatch',
    about: 'One colour from a few, as round dots: a radio group, the chosen one marked by a tick and a ring. The arrow keys move the choice.',
    code: `import { ColorSwatch } from '@nurvus/ui/respawn';

app.append(ColorSwatch({
  label: 'Note colour',
  value: 'sun',
  options: [
    { value: 'paper', name: 'Paper', color: '#FFFFFF' },
    { value: 'sun', name: 'Sun', color: '#FFEFBA' },
    { value: 'mint', name: 'Mint', color: '#D8F7E8' },
    { value: 'sky', name: 'Sky', color: '#D6EEFF' },
  ],
  onChange: (value) => console.log(value),
}));`,
  },
  {
    name: 'ImageFallback',
    about: 'A picture\'s stand-in when it can\'t be shown: stripes, a picture with a slash, and what happened in words.',
    code: `import { ImageFallback, spawn } from '@nurvus/ui/respawn';

const box = (child, width, height) => spawn({ style: { width, height, borderRadius: 12, border: '1px solid var(--nv-border)' }, children: child });
app.append(spawn({
  style: { display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' },
  children: [
    box(ImageFallback({ size: 'small', iconOnly: true, label: 'Photo 1 not available' }), 64, 64),
    box(ImageFallback(), 240, 150),
  ],
}));`,
  },
  {
    name: 'EmptyState',
    about: 'What an empty list shows: the fact, why, and the way out.',
    code: `import { Button, EmptyState } from '@nurvus/ui/respawn';

app.append(EmptyState({
  icon: 'search',
  title: 'No runs match.',
  children: 'Try fewer words, or clear the filters.',
  action: Button({ type: 'secondary', children: 'Clear Search and Filters' }),
}));`,
  },
  {
    name: 'Sidebar',
    about: 'The column beside a page that slides away whole. update({ open }) changes it in place, so it slides; its NavToggle and the logo stay in the header above it.',
    code: `import { Menu, NavToggle, Sidebar, Text } from '@nurvus/ui/respawn';

let open = true;
const toggle = NavToggle({ open, variant: 'sidebar', label: 'sidebar', controls: 'rs-sidebar' });
const sidebar = Sidebar({
  id: 'rs-sidebar', label: 'Pages', open, mode: 'docked', style: { '--sidebar-height': '100%' },
  children: { style: { padding: '16px 12px' }, children: Menu({ sections: [{ title: 'Settings', items: [{ label: 'General', href: '#/g' }, { label: 'Billing', href: '#/b' }] }], current: '#/b' }) },
});
toggle.addEventListener('click', () => { open = !open; toggle.update({ open }); sidebar.update({ open }); });

const header = document.createElement('header');
header.style.cssText = 'display:flex;align-items:center;gap:8px;padding:0 12px;height:3.5rem;border-bottom:1px solid var(--nv-border)';
header.append(toggle, Text({ children: 'Acme' }));
const body = document.createElement('div');
body.style.cssText = 'display:flex;height:14rem';
const main = document.createElement('main');
main.style.cssText = 'flex:1;padding:32px';
main.append(Text({ tone: 'muted', children: 'The page takes the room when the sidebar shuts.' }));
body.append(sidebar, main);
app.append(header, body);`,
  },
  {
    name: 'Island',
    about: 'The page\'s decision, floating over the foot of what scrolls: the main action and who it waits on, a second action at the right end.',
    code: `import { Button, Island, Text } from '@nurvus/ui/respawn';

app.append(Island({
  label: 'Your decision',
  floating: false,
  end: Button({ type: 'secondary', children: 'Request Changes' }),
  children: [
    Button({ type: 'primary', size: 'large', children: 'Approve' }),
    Text({ tone: 'muted', children: 'Waiting on Chris to approve' }),
  ],
}));`,
  },
  {
    name: 'SummaryRow',
    about: 'One line of a dashboard: a link with href, a button with onClick, a plain row without.',
    code: `import { SummaryRow, spawn } from '@nurvus/ui/respawn';

app.append(spawn({
  style: { maxWidth: '420px' },
  children: [
    SummaryRow({ label: 'Waiting on you', value: '3', urgent: true, href: '#/Respawn/SummaryRow' }),
    SummaryRow({ label: 'In progress', value: '5', href: '#/Respawn/SummaryRow' }),
    SummaryRow({ label: 'Paid this month', value: '$1,240.00' }),
  ],
}));`,
  },
  {
    name: 'Timeline',
    about: 'Dated entries on a line, newest first: when ("2 days ago") over what, a link when there is more to read.',
    code: `import { Timeline } from '@nurvus/ui/respawn';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

app.append(Timeline({
  style: { maxWidth: '360px' },
  entries: [
    { date: now - 2 * DAY, title: 'Export to PDF is now available', href: '#/Respawn/Timeline' },
    { date: now - 5 * DAY, title: 'Faster uploads on slow connections', href: '#/Respawn/Timeline' },
    { date: 'Last week', title: 'Dark mode follows your system setting' },
  ],
  moreHref: '#/Respawn/Timeline',
  moreLabel: 'View changelog',
}));`,
  },
  {
    name: 'DropZone',
    about: 'Drag a file from your computer onto the row: the outline says what a drop does, and the row says what came.',
    code: `import { DropZone, SummaryRow, spawn } from '@nurvus/ui/respawn';

let row = SummaryRow({ label: 'Front door', value: 'Nothing dropped yet' });
const zone = DropZone({
  label: 'Drop to add to Front door',
  accept: 'image/*,video/*,.heic',
  children: [row],
  onDrop: (files) => { row = row.update({ value: \`\${files.length} added\` }); },
  onRefuse: (files) => { row = row.update({ value: \`\${files.length} turned away: photos and videos only\` }); },
});

app.append(spawn({ style: { maxWidth: '480px' }, children: [zone] }));`,
  },
  {
    name: 'CopyField',
    about: 'Something to copy, in a read-only field with the copy button inside it.',
    code: `import { CopyField } from '@nurvus/ui/respawn';

app.append(CopyField({
  label: 'Share link',
  hint: 'Anyone with the link can view this note.',
  value: 'https://wordme.sh/s/7Kq2xW9mPd',
  copyLabel: 'Copy the link',
  style: { maxWidth: '420px' },
}));`,
  },
  {
    name: 'RollingNumber',
    about: 'A count that shows it has changed: update({ value }) rolls the digits that changed.',
    code: `import { Button, RollingNumber, spawn } from '@nurvus/ui/respawn';

let count = 8;
let number = RollingNumber({ value: count });
const set = (next) => { count = next; number = number.update({ value: count }); };

app.append(spawn({
  style: { display: 'flex', alignItems: 'center', gap: '16px' },
  children: [
    Button({ type: 'secondary', size: 'small', children: 'One Fewer', onClick: () => set(Math.max(0, count - 1)) }),
    spawn({ tag: 'span', children: [number, ' selected'] }),
    Button({ type: 'secondary', size: 'small', children: 'One More', onClick: () => set(count + 1) }),
  ],
}));`,
  },
  {
    name: 'TransferCard',
    about: 'One card for what goes up and what comes down. Each click sends more with update(); done, it says so for 1.5 seconds and fades away.',
    code: `import { Button, TransferCard, spawn } from '@nurvus/ui/respawn';

const total = 4e6;
let loaded = 0;
const box = spawn({ style: { maxWidth: '420px', display: 'grid', gap: '16px' } });
const fresh = () => TransferCard({ kind: 'upload', name: 'Kitchen, before', what: '3 pictures', total, onGone: () => { card.remove(); loaded = 0; card = fresh(); box.prepend(card); } });
let card = fresh();

const more = Button({
  type: 'secondary',
  size: 'small',
  children: 'Send 1 MB',
  onClick: () => {
    loaded = Math.min(total, loaded + 1e6);
    card.update({ loaded, done: loaded >= total });
  },
});

box.append(card, more);
app.append(box);`,
  },
  {
    name: 'UploadCard',
    about: 'What is uploading, floating over the page. Each click moves it on with update().',
    code: `import { Button, UploadCard, spawn } from '@nurvus/ui/respawn';

let percent = 20;
let card = UploadCard({ name: 'Front door', kind: 'photo', percent, more: 2 });

const add = Button({
  type: 'secondary',
  size: 'small',
  children: 'Add 20%',
  onClick: () => {
    percent = percent >= 100 ? 0 : percent + 20;
    card = card.update({ percent });
  },
});

app.append(spawn({ style: { maxWidth: '420px', display: 'grid', gap: '16px' }, children: [card, add] }));`,
  },
  {
    name: 'DownloadCard',
    about: 'What is coming down, floating over the page. Each click brings more with update(); done, it says so for 1.5 seconds and fades away.',
    code: `import { Button, DownloadCard, spawn } from '@nurvus/ui/respawn';

const total = 734e6;
let received = 0;
const box = spawn({ style: { maxWidth: '420px', display: 'grid', gap: '16px' } });
const fresh = () => DownloadCard({ name: 'Blade Sign, Garland Ave', what: '22 photos', total, onGone: () => { card.remove(); received = 0; card = fresh(); box.prepend(card); } });
let card = fresh();

const more = Button({
  type: 'secondary',
  size: 'small',
  children: 'Bring 200 MB',
  onClick: () => {
    received = Math.min(total, received + 200e6);
    card.update({ received, done: received >= total });
  },
});

box.append(card, more);
app.append(box);`,
  },
  {
    name: 'OptionCard',
    about: 'A radio button drawn as a card. The same name makes a group; the chosen look follows the radio by itself.',
    code: `import { OptionCard, Text, spawn } from '@nurvus/ui/respawn';

const said = Text({ tone: 'muted', children: 'Someone on my team' });
const pick = (value) => { said.textContent = value === 'team' ? 'Someone on my team' : 'Anyone nearby'; };
app.append(spawn({
  role: 'radiogroup', 'aria-label': 'Who is doing this?',
  style: { display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '460px' },
  children: [
    OptionCard({ name: 'rs-who', value: 'team', icon: 'users', title: 'Someone on my team', checked: true, onChange: pick }),
    OptionCard({ name: 'rs-who', value: 'board', icon: 'globe', title: 'Anyone nearby', description: 'It goes on the board.', onChange: pick }),
  ],
}), said);`,
  },
  {
    name: 'DateField',
    about: 'A day in the browser\'s own calendar. onChange gets YYYY-MM-DD.',
    code: `import { DateField, Text } from '@nurvus/ui/respawn';

const said = Text({ tone: 'muted', children: 'No day yet' });
app.append(
  DateField({ label: 'Finish by', value: '', style: { maxWidth: '280px' }, onChange: (day) => { said.textContent = day || 'No day yet'; } }),
  said,
);`,
  },
  {
    name: 'TimeField',
    about: 'A time of day in the browser\'s own time field. onChange gets HH:MM, on a 24-hour clock.',
    code: `import { Text, TimeField } from '@nurvus/ui/respawn';

const said = Text({ tone: 'muted', children: 'No time yet' });
app.append(
  TimeField({ label: 'Remind me at', value: '', style: { maxWidth: '200px' }, onChange: (time) => { said.textContent = time || 'No time yet'; } }),
  said,
);`,
  },
  {
    name: 'Divider',
    about: 'A rule between sections, 32 above and below (16 inside one).',
    code: `import { Divider, Text } from '@nurvus/ui/respawn';

app.append(Text({ children: 'People' }), Divider(), Text({ children: 'Run fields' }));`,
  },
  {
    name: 'Skeleton',
    about: 'Blocks the size of what loads, moving: combined (the default), sheen or pulse; hidden from screen readers.',
    code: `import { Skeleton, Text, spawn } from '@nurvus/ui/respawn';

app.append(spawn({
  'aria-busy': 'true', style: { maxWidth: '420px' },
  children: [
    Text({ variant: 'caption', tone: 'muted', role: 'status', children: 'Loading the run' }),
    Skeleton({ kind: 'title', width: 60 }),
    Skeleton({ width: 92 }),
    Skeleton({ width: 70, look: 'sheen' }),
  ],
}));`,
  },
  {
    name: 'ToastHost',
    about: 'Append the host once; then toast.success() or toast.error() from anywhere.',
    code: `import { Button, ToastHost, spawn, toast } from '@nurvus/ui/respawn';

if (!document.querySelector('.toast-host')) document.body.append(ToastHost());
app.append(spawn({
  style: { display: 'flex', gap: '8px' },
  children: [
    Button({ type: 'secondary', children: 'Save', onClick: () => toast.success('Saved') }),
    Button({ type: 'secondary', children: 'Send (fails)', onClick: () => toast.error('Could not send. Try again.') }),
    // Several at once: two stack, a third piles them behind the newest.
    Button({ type: 'secondary', children: 'Send Three', onClick: () => { toast.success('Run sent'); toast.info('Link copied'); toast.warning('Saved. The customer link is switched off.'); } }),
  ],
}));`,
  },
  {
    name: 'Calendar',
    about: 'A month with a count under each day that has any, and a key under it. A move rebuilds it in place and the focus follows; choosing calls onChange(day).',
    code: `import { Calendar, Text, spawn } from '@nurvus/ui/respawn';

const note = Text({ tone: 'muted', children: 'Choose a day.' });
app.append(Calendar({
  today: '2026-12-08',
  marks: {
    '2026-12-04': { count: 1, tone: 'danger', label: '1 run due, 1 overdue' },
    '2026-12-08': { count: 2, label: '2 runs due' },
    '2026-12-15': { count: 1, label: '1 run due' },
  },
  legend: { count: 'Due', danger: 'Overdue' },
  onChange: (day) => { note.textContent = \`Chosen: \${day}\`; },
}), spawn({ style: { marginTop: '8px' }, children: note }));`,
  },
  {
    name: 'Heatmap',
    about: 'Months of days shaded by how many fall on each, a key and a total under each month\'s name. A key or a press rebuilds it in place and the focus follows; choosing calls onChange(day).',
    code: `import { Heatmap, Text, spawn } from '@nurvus/ui/respawn';

const note = Text({ tone: 'muted', children: 'Point at or press a day for its runs.' });
app.append(Heatmap({
  month: '2026-12',
  months: 2,
  today: '2026-12-15',
  marks: {
    '2026-12-09': { count: 1, tone: 'danger', label: '1 run due, 1 overdue' },
    '2026-12-16': { count: 3, label: '3 runs due' },
    '2026-12-17': { count: 5, label: '5 runs due' },
    '2027-01-12': { count: 2, label: '2 runs due' },
  },
  total: (n) => \`\${n} due\`,
  legend: { danger: 'Has one overdue' },
  onChange: (day) => { note.textContent = \`Chosen: \${day}\`; },
}), spawn({ style: { marginTop: '8px' }, children: note }));`,
  },
  {
    name: 'ColumnChart',
    about: 'A column for each key, as tall as its value, a table of every number under it. update({ data }) redraws it in place; the keys move its one tab stop along the columns, and update() keeps it there.',
    code: `import { Button, ColumnChart, spawn } from '@nurvus/ui/respawn';

const days = (values) => values.map((value, i) => ({ key: \`2026-12-\${String(i + 4).padStart(2, '0')}\`, value }));
const chart = ColumnChart({
  label: 'People per day',
  data: days([2, 0, 3, 1, 4, 2, 5, 3, 1, 6, 2, 4, 3, 5]),
  valueLabel: (n) => \`\${n} people\`,
  valueName: 'People',
  locale: 'en-US',
});
const more = Button({
  type: 'secondary',
  children: 'Another Fortnight',
  events: { click: () => chart.update({ data: days(Array.from({ length: 14 }, () => Math.round(Math.random() * 8))) }) },
});
app.append(chart, spawn({ style: { marginTop: '12px' }, children: more }));`,
  },
  {
    name: 'BarList',
    about: 'Bars in a list, each as long as its value, its number at the tip, the largest first. limit shows the first few and a "Show all" button, which unfolds the rest in place; update({ data }) redraws it and keeps it unfolded.',
    code: `import { BarList, Button, spawn } from '@nurvus/ui/respawn';

const SITES = ['www.google.com', 'www.linkedin.com', 'github.com', 'design.nurvus.ai', 'duckduckgo.com', 'news.ycombinator.com'];
const visits = () => SITES.map((label) => ({ label, value: Math.round(Math.random() * 20) }));
const list = BarList({
  label: 'Where they came from',
  data: visits(),
  limit: 4,
  valueLabel: (n) => \`\${n} visits\`,
  locale: 'en-US',
});
const again = Button({
  type: 'secondary',
  children: 'Another Week',
  events: { click: () => list.update({ data: visits() }) },
});
app.append(list, spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'StatTile',
    about: 'One number and what it is, in a tile; with previous, ▲ or ▼ and the change against the period before. update({ value, previous }) redraws it in place.',
    code: `import { Button, StatTile, spawn } from '@nurvus/ui/respawn';

let before = 104;
const tile = StatTile({
  label: 'People',
  value: 128,
  previous: before,
  compare: 'the 30 days before',
  upIs: 'good',
  hint: 'Different visitors (address + browser)',
  locale: 'en-US',
});
const again = Button({
  type: 'secondary',
  children: 'Another Month',
  events: { click: () => { const now = Math.round(60 + Math.random() * 120); tile.update({ value: now, previous: before }); before = now; } },
});
app.append(spawn({ style: { maxWidth: '20rem' }, children: tile }), spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'LineChart',
    about: 'A line through one value for each key, with ColumnChart\'s scale, words, keys, tooltip and table. update({ data }) redraws it in place and keeps the tab stop on the same point.',
    code: `import { Button, LineChart, spawn } from '@nurvus/ui/respawn';

const hours = () => Array.from({ length: 24 }, (_, h) => ({ key: String(h).padStart(2, '0'), value: Math.round(Math.random() * 20) }));
const chart = LineChart({
  label: 'Requests by hour',
  data: hours(),
  keyName: 'Hour',
  valueName: 'Requests',
  valueLabel: (n) => \`\${n} requests\`,
  height: 140,
});
const again = Button({
  type: 'secondary',
  children: 'Another Day',
  events: { click: () => chart.update({ data: hours() }) },
});
app.append(chart, spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'WorldMap',
    about: 'The world\'s countries, each shaded by its number, with a key, a tooltip and a table. update({ data }) redraws it in place.',
    code: `import { Button, WorldMap, spawn } from '@nurvus/ui/respawn';

const visits = () => ['US', 'GB', 'CA', 'DE', 'JP', 'BR', 'AU', 'SG'].map((code) => ({ code, value: Math.round(Math.random() * 30) }));
const map = WorldMap({ label: 'Visits by country', data: visits(), valueLabel: (n) => \`\${n} visits\`, valueName: 'Visits' });
const again = Button({
  type: 'secondary',
  children: 'Another Month',
  events: { click: () => map.update({ data: visits() }) },
});
app.append(map, spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'SunburstChart',
    about: 'A whole and its parts, in rings, with the middle naming what is pointed at or focused, a legend and a table. update({ data }) redraws it in place.',
    code: `import { Button, SunburstChart, spawn } from '@nurvus/ui/respawn';

const hours = () => [
  { name: 'Work', children: [{ name: 'Code', value: 10 + Math.round(Math.random() * 20) }, { name: 'Meetings', value: Math.round(Math.random() * 12) }] },
  { name: 'Home', children: [{ name: 'Cooking', value: 7 }, { name: 'Kids', value: 8 + Math.round(Math.random() * 10) }] },
  { name: 'Sleep', value: 50 + Math.round(Math.random() * 6) },
];
const chart = SunburstChart({ label: 'A week, by the hour', data: hours(), centerLabel: 'Hours', valueLabel: (n) => \`\${n} hours\`, size: 240 });
const again = Button({
  type: 'secondary',
  children: 'Another Week',
  events: { click: () => chart.update({ data: hours() }) },
});
app.append(chart, spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'RadarChart',
    about: 'Several scores of one thing on axes round the middle, joined into a shape, the highest standing out, with a table. update({ data }) redraws it in place.',
    code: `import { Button, RadarChart, spawn } from '@nurvus/ui/respawn';

const names = ['React', 'TypeScript', 'CSS & Motion', 'Accessibility', 'Design Systems', 'Data Viz', 'Performance', 'Creativity'];
const scores = () => names.map((label) => ({ label, value: 50 + Math.round(Math.random() * 50) }));
const chart = RadarChart({ label: 'Skills', data: scores(), valueLabel: (n) => \`\${n} out of 100\`, size: 400 });
const again = Button({
  type: 'secondary',
  children: 'Other Scores',
  events: { click: () => chart.update({ data: scores() }) },
});
app.append(chart, spawn({ style: { marginTop: '12px' }, children: again }));`,
  },
  {
    name: 'PageHeader',
    about: 'The top of a page: eyebrow, title (its h1), description, actions and anything under it. update({ description }) redraws it in place.',
    code: `import { Button, PageHeader, SegmentedControl } from '@nurvus/ui/respawn';

const header = PageHeader({
  eyebrow: 'Reports',
  title: "Who's visiting",
  description: 'Last updated just now',
  actions: Button({ size: 'small', type: 'secondary', children: 'Refresh', events: { click: () => header.update({ description: \`Last updated \${new Date().toLocaleTimeString()}\` }) } }),
  children: SegmentedControl({ label: 'Period', value: '30', options: [{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: 'all', label: 'All time' }] }),
});
app.append(header);`,
  },
  {
    name: 'SegmentedControl',
    about: 'One choice from a few, the chosen one raised and aria-pressed. A press rebuilds it in place with the new value and keeps the focus on it; onChange gets the value.',
    code: `import { SegmentedControl, Text, spawn } from '@nurvus/ui/respawn';

let note = Text({ as: 'p', variant: 'caption', tone: 'muted', children: 'People per day' });
const by = SegmentedControl({
  label: 'Group by',
  value: 'day',
  options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }],
  onChange: (value) => { note = note.update({ children: \`People per \${value}\` }); },
});
app.append(by, spawn({ style: { marginTop: '8px' }, children: note }));`,
  },
  {
    name: 'LanguageSwitcher',
    about: 'The languages a page is in, each in its own words, the page\'s own marked (aria-current="page"). Real links: on a site each goes to the page in that language. update({ current }) marks another.',
    code: `import { LanguageSwitcher } from '@nurvus/ui/respawn';

const switcher = LanguageSwitcher({
  languages: [
    { code: 'en', name: 'English', href: '/' },
    { code: 'ja', name: '日本語', href: '/ja/' },
    { code: 'tr', name: 'Türkçe', href: '/tr/' },
  ],
  current: 'en',
  // Here only the mark moves, so this page stays: on a site, leave onChange out and the link opens the page.
  onChange: (code, event) => { event.preventDefault(); switcher.update({ current: code }); },
});
app.append(switcher);`,
  },
  {
    name: 'Slider',
    about: 'One value from a range, a real <input type="range"> drawn. A move changes it in place (never rebuilt mid-drag) and keeps the value; onChange gets it.',
    code: `import { Slider, Text, spawn } from '@nurvus/ui/respawn';

const note = Text({ as: 'p', variant: 'caption', tone: 'muted', children: 'The after picture from 50%' });
app.append(spawn({
  style: { maxWidth: '320px' },
  children: [
    Slider({ label: 'Divider', value: 50, showValue: true, format: (v) => \`\${v}%\`, onChange: (at) => { note.textContent = \`The after picture from \${at}%\`; } }),
    note,
  ],
}));`,
  },
  {
    name: 'Sheet',
    about: 'Rises from the foot of the screen. update({ visible }) slides it in place; focus goes in, and back to the button when it closes.',
    code: `import { Button, Sheet, TextField, spawn } from '@nurvus/ui/respawn';

const sheet = Sheet({
  title: 'Request changes',
  mountEl: document.body,
  onClose: () => sheet.update({ visible: false }),
  children: spawn({
    style: { display: 'flex', flexDirection: 'column', gap: '16px' },
    children: [
      TextField({ label: 'What needs to change?', multiline: true }),
      Button({ children: 'Send to the runner', onClick: () => sheet.update({ visible: false }) }),
    ],
  }),
});
app.append(Button({ type: 'secondary', children: 'Request changes', onClick: () => sheet.update({ visible: true }) }));`,
  },
  {
    name: 'Modal',
    about: 'In the middle of the screen over the dimmed page. update({ visible }) grows it in from 60% and sends it away, in place; focus goes in, and back to the button when it closes. footer pins its buttons at its foot.',
    code: `import { Button, Modal, Text } from '@nurvus/ui/respawn';

const close = () => modal.update({ visible: false });
const modal = Modal({
  title: 'Delete this note?',
  size: 'small',
  mountEl: document.body,
  onClose: close,
  children: Text({ as: 'p', variant: 'body', children: 'It goes from every device you sign in on.' }),
  // Its buttons at its foot: the way out first, the action at the edge.
  footer: [
    Button({ type: 'secondary', children: 'Keep It', onClick: close }),
    Button({ type: 'danger', children: 'Delete Note', onClick: close }),
  ],
});
app.append(Button({ type: 'secondary', children: 'Delete Note', onClick: () => modal.update({ visible: true }) }));`,
  },
  {
    name: 'Button',
    about: 'A <button>. onClick, disabled and any other attribute go on it.',
    code: `import { Button, Layout, Text } from '@nurvus/ui/respawn';

const note = Text({ variant: 'caption', tone: 'muted', children: 'Not saved yet' });

app.append(Layout({
  itemSpacing: 12,
  children: [
    Layout({
      display: 'flex',
      itemSpacing: 8,
      children: [
        Button({ children: 'Save', onClick: () => { note.textContent = 'Saved'; } }),
        Button({ type: 'secondary', children: 'Cancel' }),
        Button({ size: 'small', disabled: true, children: 'Disabled' }),
      ],
    }),
    note,
  ],
}));`,
  },
  {
    name: 'ButtonGroup',
    about: 'Joins Buttons into one row.',
    code: `import { Button, ButtonGroup } from '@nurvus/ui/respawn';

app.append(ButtonGroup({
  children: [
    Button({ type: 'secondary', children: 'Day' }),
    Button({ type: 'secondary', children: 'Week' }),
    Button({ type: 'secondary', children: 'Month' }),
  ],
}));`,
  },
  {
    name: 'FullPageModal',
    about: 'A modal dialog over the whole screen. Mount it on document.body; update({ visible }) opens and closes it. Focus moves in and back; Esc calls onClose.',
    code: `import { Button, FullPageModal, Panel } from '@nurvus/ui/respawn';

const modal = FullPageModal({
  id: 'respawn-settings',
  title: 'Settings',
  mountEl: document.body,
  onClose: () => modal.update({ visible: false }),
  headerActions: Button({
    size: 'small',
    children: 'Close',
    onClick: () => modal.update({ visible: false }),
  }),
  children: Panel({ style: { margin: 16 }, children: 'The modal covers the page.' }),
});

app.append(Button({ children: 'Open the modal', onClick: () => modal.update({ visible: true }) }));`,
  },
  {
    name: 'HistoryList',
    about: 'Undo history, newest first. The app owns the history: a click calls onJump, and the app moves the current step.',
    code: `import { HistoryList } from '@nurvus/ui/respawn';

const now = Date.now();
const steps = [
  { id: 1, label: 'Hide layer', detail: 'triforce', time: now - 9000 },
  { id: 2, label: 'Delete layer', detail: 'zelda_dark_shadow', time: now - 6000 },
  { id: 3, label: 'Rename layer', detail: 'cloud', time: now - 3000 },
  { id: 4, label: 'Edit class', detail: '.me404', time: now },
];

let list = HistoryList({
  steps,
  index: steps.length,
  onJump: (step) => { list = list.update({ index: step }); },
});

app.append(list);`,
  },
  {
    name: 'Icon',
    about: 'An <svg> icon from the NURVUS set: as tall as its words\' capitals, in the text color. update({ name }) swaps it.',
    code: `import { Button, Icon, Layout, Text } from '@nurvus/ui/respawn';

let state = Icon({ name: 'lock', label: 'Locked', size: 20 });

app.append(Layout({
  display: 'flex',
  alignItems: 'center',
  itemSpacing: 12,
  children: [
    state,
    Button({ type: 'secondary', children: [Icon({ name: 'unlock' }), ' Unlock'], onClick: () => { state = state.update({ name: 'unlock', label: 'Unlocked' }); } }),
    Text({ tone: 'muted', children: [Icon({ name: 'info' }), ' Icons fit their words: as tall as a capital.'] }),
  ],
}));`,
  },
  {
    name: 'Layout',
    about: 'Puts its children in a column or a row, with space from the 8px grid between them.',
    code: `import { Layout, Tag } from '@nurvus/ui/respawn';

app.append(Layout({
  itemSpacing: 12,
  children: [
    Layout({
      display: 'flex',
      itemSpacing: 8,
      children: [Tag({ children: 'A' }), Tag({ children: 'row' }), Tag({ children: 'of tags' })],
    }),
    Layout({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      itemSpacing: 4,
      children: [Tag({ tone: 'accent', children: 'A column' }), Tag({ tone: 'accent', children: 'of tags' })],
    }),
  ],
}));`,
  },
  {
    name: 'Link',
    about: 'An <a>. href, target and any other attribute go on it.',
    code: `import { Link } from '@nurvus/ui/respawn';

app.append(Link({ href: '#/Components/Link', children: 'The React Link' }));`,
  },
  {
    name: 'LinkButton',
    about: 'A <button> that looks like a link: the accent\'s words, no box. icon, loading and htmlType as on a Button; any other attribute goes on it.',
    code: `import { LinkButton } from '@nurvus/ui/respawn';

let locate = LinkButton({ icon: 'navigate', htmlType: 'button', children: 'Use My Location' });
locate = locate.update({ onClick: () => { locate = locate.update({ loading: true }); } });
app.append(locate);`,
  },
  {
    name: 'Loader',
    about: 'The NURVUS mark with a light running round it. A status: screen readers say its label once. Remove it when the thing has loaded.',
    code: `import { Button, Loader, Stack, Text } from '@nurvus/ui/respawn';

let shown = Loader({ label: 'Loading photos', showLabel: true });
const toggle = Button({
  type: 'secondary',
  size: 'small',
  children: 'Finish',
  onClick: () => {
    const done = shown.matches('.loader');
    const next = done ? Text({ children: '12 photos' }) : Loader({ label: 'Loading photos', showLabel: true });
    shown.replaceWith(next);
    shown = next;
    toggle.textContent = done ? 'Load again' : 'Finish';
  },
});

app.append(Stack({ gap: 12, align: 'start', children: [shown, toggle] }));`,
  },
  {
    name: 'Grid',
    about: 'Equal columns: a count that changes at the breakpoints, or as many as fit (minItemWidth).',
    code: `import { Grid, Panel, Text } from '@nurvus/ui/respawn';

app.append(Grid({
  columns: { base: 1, sm: 2, lg: 3 },
  gap: 16,
  children: ['Checkout API', 'Search', 'Billing jobs'].map((name) => Panel({ title: name, children: Text({ tone: 'muted', children: 'Healthy' }) })),
}));`,
  },
  {
    name: 'Stack',
    about: 'A column or a row with even space between the children; the direction can change at a breakpoint.',
    code: `import { Button, Stack, Tag } from '@nurvus/ui/respawn';

app.append(Stack({
  direction: { base: 'column', md: 'row' },
  gap: 8,
  align: 'start',
  children: [Tag({ tone: 'success', children: 'Ready' }), Button({ children: 'Publish' }), Button({ type: 'secondary', children: 'Preview' })],
}));`,
  },
  {
    name: 'Anchor',
    about: '"On this page": the rail bends with the levels and its highlight follows the section in view. Here it is set from code with current.',
    code: `import { Anchor, Button } from '@nurvus/ui/respawn';

const items = [
  { href: '#install', label: 'Install' },
  { href: '#usage', label: 'Usage' },
  { href: '#anatomy', label: 'Anatomy', level: 2 },
  { href: '#api', label: 'API' },
];
let at = 0;
let toc = Anchor({ id: 'respawn-toc', items, current: items[at].href });

app.append(toc, Button({
  type: 'secondary',
  size: 'small',
  children: 'Next section',
  onClick: () => { at = (at + 1) % items.length; toc = toc.update({ current: items[at].href }); },
}));`,
  },
  {
    name: 'Dropdown',
    about: 'A button that opens a menu of actions. Opening and closing change it in place; choosing runs the action and puts focus back on the button.',
    code: `import { Dropdown, Text } from '@nurvus/ui/respawn';

const note = Text({ tone: 'muted', children: 'Nothing yet' });

app.append(Dropdown({
  id: 'respawn-dropdown',
  label: 'Actions',
  items: [
    { label: 'Duplicate', onSelect: () => { note.textContent = 'Duplicated'; } },
    { label: 'Rename', onSelect: () => { note.textContent = 'Renamed'; } },
    { label: 'Delete', onSelect: () => { note.textContent = 'Deleted'; } },
  ],
}), note);`,
  },
  {
    name: 'ImageViewer',
    about: 'Photos, full screen: click or Z to zoom, drag to move, ← → for the next one, Esc to close, ? for the keys. update({ index }) shows another photo, at Fit.',
    code: `import { Button, ImageViewer } from '@nurvus/ui/respawn';

const photo = (label) => \`data:image/svg+xml,\${encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="#3E5A80"/><text x="800" y="620" font-size="96" text-anchor="middle" fill="white">\${label}</text></svg>\`)}\`;
const images = [{ src: photo('Front'), alt: 'The building front' }, { src: photo('Side'), alt: 'The side wall' }];
let viewer = ImageViewer({ images, index: null, mountEl: document.body });
const show = (index) => { viewer = viewer.update({ index }); };
viewer = viewer.update({ onIndexChange: show, onClose: () => show(null) });
app.append(Button({ type: 'secondary', onClick: () => show(0), children: 'Open the Photos' }));`,
  },
  {
    name: 'Kbd',
    about: 'Key caps for a shortcut: a <kbd> holding a <kbd> per key.',
    code: `import { Kbd, Text } from '@nurvus/ui/respawn';

app.append(Text({ children: ['Show or hide the sidebar: ', Kbd({ keys: ['⌘', 'B'] })] }));`,
  },
  {
    name: 'ThemeToggle',
    about: 'The light / dark switch: a ghost icon button, the sun by day and the moon by night. update({ dark }) changes it in place, so the two turn and swap. It does not set the theme: setTheme does.',
    code: `import { ThemeToggle } from '@nurvus/ui/respawn';

// Your app keeps the side: set your theme in onChange (setTheme), then update({ dark }).
let dark = false;
const toggle = ThemeToggle({
  dark,
  onChange: (next) => {
    dark = next;
    toggle.update({ dark });
  },
});
app.append(toggle);`,
  },
  {
    name: 'NavToggle',
    about: 'The show/hide navigation button: the hamburger or the sidebar icon. update({ open }) changes it in place, so the bars move.',
    code: `import { NavToggle, Stack } from '@nurvus/ui/respawn';

let open = false;
const toggles = [
  NavToggle({ open, lines: 'asymmetric', label: 'menu' }),
  NavToggle({ open, variant: 'sidebar', label: 'sidebar' }),
];
toggles.forEach((toggle) => toggle.addEventListener('click', () => {
  open = !open;
  toggles.forEach((t) => t.update({ open }));
}));

app.append(Stack({ direction: 'row', gap: 16, children: toggles }));`,
  },
  {
    name: 'Tooltip',
    about: 'A short label for a control, with its shortcut as key caps. It wraps the element and describes it (aria-describedby).',
    code: `import { Button, Icon, Tooltip } from '@nurvus/ui/respawn';

app.append(Tooltip({
  id: 'respawn-tip',
  content: 'Save',
  shortcut: ['⌘', 'S'],
  align: 'start',
  children: Button({ type: 'secondary', size: 'small', 'aria-label': 'Save', children: Icon({ name: 'download' }) }),
}));`,
  },
  {
    name: 'Menu',
    about: 'Links make navigation (shown here: sections that open and close, the current page marked); onSelect items make a menu of actions; kind: "tree" makes rows to pick from, like layers. The arrow keys move between items.',
    code: `import { Menu, Text } from '@nurvus/ui/respawn';

const status = Text({ variant: 'caption', tone: 'muted', children: 'Click a link or a chevron, or use the arrow keys' });

app.append(Menu({
  id: 'respawn-demo-nav',
  current: '#/billing',
  onNavigate: (href, event) => { event.preventDefault(); status.textContent = 'Go to ' + href; },
  onToggle: (id, open) => { status.textContent = id + (open ? ' opened' : ' closed'); },
  sections: [
    { title: 'Account', href: '#/account', items: [
      { label: 'Profile', href: '#/profile' },
      { label: 'Security', href: '#/security' },
    ] },
    { title: 'Settings', items: [
      { label: 'General', href: '#/general' },
      { label: 'Billing', href: '#/billing' },
    ] },
  ],
}), status);`,
  },
  {
    name: 'Panel',
    about: 'A card with an optional title and caption.',
    code: `import { Panel, Text } from '@nurvus/ui/respawn';

app.append(Panel({
  title: 'Deployments',
  caption: 'Updated a minute ago',
  children: Text({ as: 'p', variant: 'body', tone: 'muted', children: 'Three services are live.' }),
}));`,
  },
  {
    name: 'Progress',
    about: 'A progress bar. Each click builds a new bar with update().',
    code: `import { Button, Layout, Progress } from '@nurvus/ui/respawn';

let percent = 30;
let bar = Progress({ percent, label: 'Uploading', showValue: true });

const add = Button({
  type: 'secondary',
  size: 'small',
  children: 'Add 10%',
  onClick: () => {
    percent = percent >= 100 ? 0 : percent + 10;
    bar = bar.update({ percent, status: percent === 100 ? 'success' : 'active' });
  },
});

app.append(Layout({ itemSpacing: 12, children: [bar, add] }));`,
  },
  {
    name: 'Select',
    about: 'Pick one value from a list. Opening, moving and picking change the element in place; picking calls onChange.',
    code: `import { Select, Text } from '@nurvus/ui/respawn';

const status = Text({ variant: 'caption', tone: 'muted', children: 'Deploying to eu-west' });

app.append(Select({
  id: 'respawn-demo-region',
  label: 'Region',
  value: 'eu-west',
  onChange: (value) => { status.textContent = 'Deploying to ' + value; },
  options: [
    { value: 'us-east', label: 'US East', description: 'Virginia' },
    { value: 'us-west', label: 'US West', description: 'Oregon' },
    { value: 'eu-west', label: 'EU West', description: 'Ireland' },
  ],
}), status);`,
  },
  {
    name: 'Table',
    about: 'A data table. A column\'s render can return text, an element or a component; a sortable column\'s header sorts it.',
    code: `import { Table, Tag } from '@nurvus/ui/respawn';

app.append(Table({
  columns: [
    { dataKey: 'name', title: 'Service', sortable: true },
    { dataKey: 'region', title: 'Region', sortable: true },
    {
      dataKey: 'status',
      title: 'Status',
      render: (value) => Tag({ tone: value === 'Live' ? 'success' : 'warning', children: value }),
    },
  ],
  data: [
    { name: 'api', region: 'eu-west', status: 'Live' },
    { name: 'web', region: 'us-east', status: 'Live' },
    { name: 'jobs', region: 'eu-west', status: 'Paused' },
  ],
}));`,
  },
  {
    name: 'Tag',
    about: 'A small label in one of six tones. spawn() builds the row they sit in.',
    code: `import { spawn, Tag } from '@nurvus/ui/respawn';

const tones = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'];

app.append(spawn({
  style: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  children: tones.map((tone) => Tag({ tone, children: tone })),
}));`,
  },
  {
    name: 'Text',
    about: 'Text in one of the type roles: display, title, body, caption or mono.',
    code: `import { Layout, Text } from '@nurvus/ui/respawn';

app.append(Layout({
  itemSpacing: 8,
  children: [
    Text({ as: 'h3', variant: 'title', children: 'A section title' }),
    Text({ as: 'p', variant: 'body', children: 'Body text, for paragraphs.' }),
    Text({ as: 'p', variant: 'caption', tone: 'muted', children: 'A caption, in the muted tone.' }),
    Text({ variant: 'mono', children: 'npm install @nurvus/ui' }),
  ],
}));`,
  },
  {
    name: 'Title',
    about: 'A heading, <h1> to <h6>.',
    code: `import { Layout, Title } from '@nurvus/ui/respawn';

app.append(Layout({
  itemSpacing: 8,
  children: [
    Title({ level: 1, children: 'Heading 1' }),
    Title({ level: 3, children: 'Heading 3' }),
    Title({ level: 5, type: 'secondary', children: 'Heading 5, secondary' }),
  ],
}));`,
  },
];

export const RETURNS = {
  WorldMap: '<div> (an <svg aria-hidden> of the countries, an <ol role="list"> naming the lit ones, a <ul> key, a <details> table)',
  SunburstChart: '<div> (an <svg aria-hidden> of arcs, an <ol role="list"> naming them, a <ul> legend, a <details> table)',
  RadarChart: '<div> (an <svg aria-hidden> of rings and the shape, its dots and labels hidden too, an <ol role="list"> of the points in words, a <details> table)',
  Avatar: '<span>', ThemeSwatch: '<span>', RollingNumber: '<span>', CopyField: '<div> holding a TextField', ColorSwatch: '<div role="radiogroup"> of <button role="radio">s', CardStrip: '<div> (a <ul role="list"> of <button>s, and two arrow Buttons)', NodeMap: '<div> (a <div role="img"> holding the <canvas>, a <div> of full cards beside it (each a <div role="group">, with renderNode), a live <p>, a hint <p>, and the zoom and Fit Buttons, with Pause when it drifts)', ImageFallback: '<span role="img">', Callout: '<div role="status"> (danger: role="alert")', Badge: '<span> (pinned: <span class="badge-anchor">)', Calendar: '<div> (a <table role="grid"> inside)', Heatmap: '<div> (a <table role="grid"> for each month)', ColumnChart: '<div> (an <ol role="list"> of columns, a <details> table)', BarList: '<div> (an <ol role="list">, ranked, or a <ul role="list"> in the order given, and a "Show all" <button> with a limit)', StatTile: '<div> (its parts in <p>s)', LineChart: '<div> (an <ol role="list"> of points over an <svg aria-hidden>, a <details> table; with series, a <ul> legend first)', PageHeader: '<div> (its title an <h1>, or the level given)', SegmentedControl: '<div role="group"> of <button aria-pressed>s', Slider: '<div> (an <input type="range"> inside, unseen over the drawn track)', Checkbox: '<label>', Switch: '<label>', DateField: '<div>', TimeField: '<div>', Divider: '<hr>', EmptyState: '<div>', OptionCard: '<label>', Sheet: '<div class="sheet-portal"> (mount it on <body>)', Modal: '<div class="modal-portal"> (mount it on <body>)', Skeleton: '<span aria-hidden="true">', SummaryRow: '<a>, <button> or <div>', Timeline: '<div> holding an <ol>', UploadCard: '<div>', DownloadCard: '<div>', DropZone: '<div>', ToastHost: '<div class="toast-host"> (append it once)', Sidebar: '<div class="sidebar-frame"> (display: contents) holding <aside> and its backdrop', TextField: '<div>', Button: '<button>', ButtonGroup: '<div>', FullPageModal: '<div class="portal">', HistoryList: '<ol>', Icon: '<svg>', Layout: '<div>', Link: '<a>', LinkButton: '<button>',
  LanguageSwitcher: '<nav> (a <ul role="list"> of links, the current one aria-current="page")', Menu: '<nav> (links) or <div role="menu"> (actions)', Loader: '<div role="status">', Anchor: '<nav>', Dropdown: '<div>', Kbd: '<kbd>', ImageViewer: '<div role="dialog">', NavToggle: '<button>', ThemeToggle: '<button role="switch">', Tooltip: '<span>', Grid: '<div>', Stack: '<div>', Panel: '<section>', Island: '<section aria-label> (a region)', Progress: '<div>', Select: '<div>', Table: '<table>', Tag: '<span>', Text: '<span> (or as)', Title: '<h1> to <h6>',
};
export const NOTES = {
  NodeMap: 'update() with new nodes, links, places or motion changes the map in place: nothing on it moves, only new nodes are placed, and where it was moved and zoomed to is kept. update() with another className, style or height builds it again, with every node where it was.',
  CardStrip: 'It keeps the Tab stop itself: the arrow keys move it along the cards in place, without a rebuild, and the two arrows show and hide in place. update() rebuilds it where it was slid to, on the same Tab stop; after onRemove the focus goes to the card in the removed one\'s place.',
  WorldMap: 'The keys move the tab stop along the lit places in place, without a rebuild, and the tooltip opens and closes in place. update() rebuilds it, and the tab stop goes back to the largest.',
  Table: 'A sortable column\'s header is a button: a press rebuilds the table in place with the next sort (its column, turned round, then the order given), keeps it in sort, calls onSortChange(sort), and the focus stays on that header.',
  Heatmap: 'It keeps the focused day itself and the chosen one in value: a key or a choice rebuilds it in place, and the focus follows onto the day (after a press, its tooltip too). Choosing calls onChange(day). The tooltip under the pointer opens and closes in place.',
  BarList: 'It keeps "Show all" itself: pressed, it unfolds the rest in place, without a rebuild (the button\'s words and aria-expanded too), and update() keeps it unfolded.',
  RadarChart: 'Nothing on it moves or takes the focus but the table\'s summary: update() rebuilds it, and the table folds again.',
  SunburstChart: 'The keys move the tab stop along the arcs in place, without a rebuild; pointing and focusing write the middle in place. update() rebuilds it, and the tab stop goes back to the first arc.',
  LineChart: 'ColumnChart\'s: it keeps the tab stop itself, the keys move it along the points without a rebuild, and update() keeps it on the same point (the last, if there are fewer now). The tooltip opens and closes in place.',
  ColumnChart: 'It keeps the tab stop itself: the keys move it along the columns without a rebuild, and update() keeps it on the same column (the last, if there are fewer now). The tooltip opens and closes in place.',
  Calendar: 'It keeps the focused day in month and the chosen one in value: a move or a choice rebuilds it in place, and the focus follows onto the day (or back to the month button). Choosing calls onChange(day); turning the month calls onMonthChange(YYYY-MM). Once on the page it draws the month wherever seven days of 44 fit (309 wide) and the week where they do not, and rebuilds in place when its width crosses that.',
  NavToggle: 'update({ open }) changes it in place (the bars animate); other changes rebuild it.',
  ThemeToggle: 'update({ dark }) changes it in place (the sun and moon turn and swap); other changes rebuild it, on the same side. A click calls onChange(dark) with the side to go to: set your theme there, then update({ dark }).',
  Tooltip: 'Opens and closes in place on hover, focus and Esc; the element you pass in gets aria-describedby.',
  Anchor: 'Follows the scrolling in place (the element stays the same); update({ current }) sets the section from code.',
  Dropdown: 'Opening, closing and choosing change it in place; choosing calls the action\'s onSelect.',
  DropZone: 'Watches the element it returns for dragged files; update({ disabled, label… }) rebuilds it.',
  CopyField: 'A press copies the value and its button becomes a check named Copied for 1.5 seconds; update({ value }) changes what it holds, in place.',
  RollingNumber: 'update({ value }) builds it again, and the digits that changed roll from the value it showed before (a higher one from the top, a lower one from below). Keep the element it returns.',
  TransferCard: 'update({ loaded, total, done, status… }) changes it in place, card and status the same elements. done: true holds it 1.5 seconds, then it fades and calls onGone: take it off the page there (card.remove()). status: "failed" stays; with onDismiss it has a Dismiss button, and with onRetry a Try now button before it (retryLabel names it).',
  UploadCard: 'update({ percent, name, more… }) changes it in place, so its status stays the same node: the percent alone says nothing new; the next name or count is said once. update({ done: true }) fills it, holds 1.5 seconds and takes it away, then onGone.',
  DownloadCard: 'update({ received, total, done… }) changes it in place, card and status the same elements. done: true holds it 1.5 seconds, then it fades and calls onGone: take it off the page there.',
  FullPageModal: 'Mount it on document.body. update({ visible }) animates it in or out and keeps the same element.',
  HistoryList: 'A click calls onJump(step). Move the current step with update({ index }).',
  Icon: 'update({ name }) draws another icon in its place.',
  Menu: 'A toggle opens or closes its section in place, then calls onToggle(id, open). update({ current }) marks another page. kind: "tree": a click (or Enter) marks the row active (same element), then calls onClick(event, path).',
  Select: 'Opening, moving and picking change it in place; picking calls onChange(value, option). update({ value }) sets it from code.',
};

const IMPORT_RE = /^import\s[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm;

/** Runs a demo's code with the names its import line asks for, and `app`. */
function run(code, app) {
  const names = [];
  const body = code.replace(IMPORT_RE, (line) => {
    const list = line.match(/\{([^}]*)\}/);
    if (list) list[1].split(',').map((n) => n.trim()).filter(Boolean).forEach((n) => names.push(n));
    return '';
  });
  // eslint-disable-next-line no-new-func
  new Function('nurvus', 'app', `"use strict";\nconst { ${names.join(', ')} } = nurvus;\n${body}`)(NurvusRespawn, app);
}

/** One component: the Respawn version running in a box, then its code. */
export function Demo({ name, about, code, heading = true }) {
  const host = React.useRef(null);
  const [error, setError] = React.useState(null);
  React.useEffect(() => {
    const app = host.current;
    const before = new Set(document.body.children);
    try { run(code, app); } catch (e) { setError(e.message); }
    // The modal mounts itself on <body>: take it away with the page.
    const added = [...document.body.children].filter((el) => !before.has(el));
    return () => { app.replaceChildren(); added.forEach((el) => el.remove()); };
  }, [code]);
  return (
    <section className="rg-demo" data-demo={ name }>
      { heading && <h3 className="rg-h3"><a href={ href('Respawn', name) }>{ name }</a></h3> }
      <p>{ tx(about) }</p>
      <div className="rg-frame">
        <div className="rg-preview" ref={ host } />
        { error && <pre className="dx-example-error" role="alert">{ error }</pre> }
        <Example owner="Guide" code={ code } mode="static" />
      </div>
    </section>
  );
}

function Step({ n, title, children }) {
  return (
    <section className="gd-step">
      <h2 className="gd-h2"><span className="gd-n" aria-hidden="true">{ n }</span><T>{ title }</T></h2>
      { children }
    </section>
  );
}

/** For developers without React: the components as plain DOM, with Respawn or alone. */
export default function RespawnGuide() {
  const { Table: ApiTable } = NurvusReact;
  const columns = [
    { dataKey: 'name', title: tx('Call'), render: (value) => <code>{ value }(props)</code> },
    { dataKey: 'returns', title: tx('Returns'), render: (value) => <code>{ value }</code> },
    { dataKey: 'notes', title: tx('Notes') },
  ];
  const api = DEMOS.map(({ name }) => ({ key: name, name, returns: RETURNS[name], notes: tx(NOTES[name] || 'Rebuilt by update(changes).') }));
  return (
    <div className="dx-page gd rg">
      <h1 className="dx-page-title"><T>Respawn</T></h1>
      <p className="dx-lede"><T>
        The NURVUS components and themes as plain DOM elements, for Respawn or any page without React. Every React
        component has a Respawn version with the same props and the same markup; each one also has its own page in the
        Respawn section of the menu.
      </T></p>

      <Step n={ 1 } title="What It Is">
        <p><T>
          Each component is a function. Give it the same props as the React component, and it returns a real element:
          {' '}<code>Button</code> returns a <code>&lt;button&gt;</code>, <code>Table</code> a <code>&lt;table&gt;</code>.
          You put the element on the page yourself. React is not needed.
        </T></p>
        <p><T>
          Respawn is a small DOM library. <code>Spawn</code> builds an element, <code>Mount</code> adds it to the page,
          and <code>Respawn</code> swaps one element for another. The components work with all three.
        </T></p>
      </Step>

      <Step n={ 2 } title="Install">
        <p><T>
          <strong>With a bundler</strong> (recommended): install from npm and import parts by name. Vite or webpack 5
          keeps only the parts you import, and the import brings their styles and the default theme, Apollo White.
          Nothing to set up, and a new NURVUS is a new version number.
        </T></p>
        <Example owner="Guide" code={ INSTALL } mode="static" />
        <p><T>
          <strong>No bundler?</strong> <code>nurvus-vendor</code> copies only your parts into your site:{' '}
          <code>dist/browser/</code> has each one as an ES module a browser loads as it is, with no import map (every
          import inside is a relative path). It copies the ones you name, with one <code>nurvus.css</code> for them,
          and prints the tags for the page. A visitor&apos;s saved theme comes back with <code>--theme-api</code>.
        </T></p>
        <Example owner="Guide" code={ PIECES } mode="static" />
        <p><T>Or add <code>dist/respawn.js</code>, one script with every part. It puts the same functions on <code>window.nurvusRespawn</code>.</T></p>
        <Example owner="Guide" code={ SCRIPT } mode="static" />
        <p><T>
          Load the pieces or <code>respawn.js</code>, not both: two copies give two fields the same id. The sizes, and
          both ways to load only your parts drawn side by side (who picks the parts, and when):{' '}
          <a href={ href('Guides', 'Bundle size') }>Bundle Size</a>, under Respawn.
        </T></p>
        <p><T>
          The styles are also CSS files, for a page that links its CSS itself (for example, HTML made on a server with
          the same classes).
        </T></p>
        <Example owner="Guide" code={ CSS_FILES } mode="static" />
        <Example owner="Guide" code={ CSS_LINKS } mode="static" />
      </Step>

      <Step n={ 3 } title="With Respawn">
        <p><T>
          A component's element goes anywhere an element goes in Respawn: in the children of <code>Spawn</code>, and
          in <code>Mount</code> and <code>Respawn</code>.
        </T></p>
        <Example owner="Guide" code={ WITH_RESPAWN } mode="static" />
        <p><T>
          Props work as in <code>Spawn</code>: <code>events: {'{ click }'}</code> or <code>onClick</code> for
          listeners, a <code>style</code> object, and children as text, elements or nested props.
        </T></p>
      </Step>

      <Step n={ 4 } title="Change an Element">
        <p><T>
          Respawn changes a page by building a new element and swapping it in. Each component's element can do this
          itself: <code>update(changes)</code> builds it again with your changes (the other props stay), swaps it in and
          returns the new element. Keep what it returns.
        </T></p>
        <Example owner="Guide" code={ UPDATE } mode="static" />
        <ul className="gd-list">
          <li><T><strong>Menu</strong> changes in place: a chevron (or ← →) opens or closes its section, then calls <code>onToggle(id, open)</code>; with <code>kind: 'tree'</code>, a click (or Enter) marks that row active, then calls <code>onClick(event, path)</code>.</T></li>
          <li><T><strong>Select</strong> changes in place: opening, moving and picking; a pick calls <code>onChange(value, option)</code>.</T></li>
          <li><T><strong>FullPageModal</strong> changes in place: <code>update({'{ visible: true }'})</code> animates it in, <code>false</code> animates it out and hides it.</T></li>
          <li><T><strong>HistoryList</strong> shows what you give it, like the React one. A click calls <code>onJump(step)</code>; you move the current step with <code>update({'{ index: step }'})</code>.</T></li>
        </ul>
      </Step>

      <h2 className="gd-h2"><T>The Components</T></h2>
      <p className="gd-p"><T>
        Every example runs on this page. In each one, <code>app</code> is the element it renders into, such as
        {' '}<code>document.getElementById('app')</code>. The props are the same as in React: each name links to the
        component's page.
      </T></p>
      { DEMOS.map((demo) => <Demo key={ demo.name } { ...demo } />) }

      <h2 className="gd-h2"><T>Same Markup as React</T></h2>
      <p className="gd-p"><T>
        Each function makes the same tags, classes, data attributes and text as its React component. So the same CSS
        styles both, every theme applies the same way, and both can be on one page.
      </T></p>
      <ul className="gd-list">
        <li><T><strong>FullPageModal</strong> returns its element for you to mount. React puts it into <code>&lt;body&gt;</code> itself.</T></li>
        <li><T><strong>HistoryList</strong> with no steps returns an empty, hidden list, so there is an element to update. React renders nothing.</T></li>
        <li><T><strong>Menu</strong> with <code>kind: 'tree'</code> marks a clicked row active by itself, and <strong>Select</strong> keeps the value it was given or picked. In React, the app sets <code>activePath</code> and <code>value</code>.</T></li>
      </ul>

      <h2 className="gd-h2"><T>The API</T></h2>
      <p className="gd-p"><T>
        Also exported: <code>spawn(props)</code>, which builds an element from the same props as Respawn&apos;s <code>Spawn</code>,
        and the theme API from <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a> (<code>setTheme</code>,
        {' '}<code>initTheme</code>, <code>currentTheme</code>, <code>themes</code>…).
      </T></p>
      <div className="rg-scroll">
        <ApiTable className="gd-api rg-api" columns={ columns } data={ api } />
      </div>
    </div>
  );
}
