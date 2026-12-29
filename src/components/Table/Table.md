### Rows and Columns
Every table has one look: 14px words on a 20px line, 8 above and below them, 12 at both sides. A row of one line is exactly 40 tall with the hairline under it counted inside, so rows sit on the 8px grid and line up with a 40 button beside them; the words sit centred in the row. A row whose words wrap grows by whole lines of 20. A table drawn as one card per row on a phone keeps its card's own spacing.
```jsx
import React from 'react';
import { Table } from '@nurvus/ui';

// mock data provided from https://www.mockaroo.com/
const data = [
  {
    id: "1",
    first_name: "Danya",
    last_name: "Tuberfield",
    email: "dtuberfield0@blogspot.com",
    ip_address: "155.124.39.178"
  },
  {
    id: "2",
    first_name: "Halette",
    last_name: "Kiltie",
    email: "hkiltie1@google.com.br",
    ip_address: "68.194.170.222"
  },
  {
    id: "3",
    first_name: "Dene",
    last_name: "Frary",
    email: "dfrary2@shinystat.com",
    ip_address: "125.232.160.118"
  },
  {
    id: "4",
    first_name: "Keeley",
    last_name: "Fullard",
    email: "kfullard3@chronoengine.com",
    ip_address: "111.189.5.201"
  },
  {
    id: "5",
    first_name: "Culver",
    last_name: "O'Lahy",
    email: "colahy4@wordpress.org",
    ip_address: "136.24.198.12"
  },
  {
    id: "6",
    first_name: "Myriam",
    last_name: "Szanto",
    email: "mszanto5@posterous.com",
    ip_address: "230.65.200.78"
  },
  {
    id: "7",
    first_name: "Matilda",
    last_name: "Hadkins",
    email: "mhadkins6@phoca.cz",
    ip_address: "163.15.137.114"
  },
  {
    id: "8",
    first_name: "Hephzibah",
    last_name: "Mothersole",
    email: "hmothersole7@ning.com",
    ip_address: "50.56.113.104"
  },
  {
    id: "9",
    first_name: "Hayley",
    last_name: "Hayers",
    email: "hhayers8@dagondesign.com",
    ip_address: "240.18.69.87"
  },
  {
    id: "10",
    first_name: "Rheba",
    last_name: "Bedbrough",
    email: "rbedbrough9@diigo.com",
    ip_address: "142.100.46.215"
  }
];

const columns = [
  {
    title: 'First Name',
    dataKey: 'first_name'
  },
  {
    title: 'Last Name',
    dataKey: 'last_name'
  },
  {
    title: 'IP Address',
    dataKey: 'ip_address'
  }
];

<Table
  columns={ columns }
  data={ data }
/>
```

### Sort by a Column
A column with `sortable` has a header to press, as on FieldRun's Runs: once for the column's own order (an arrow down), again to turn it round (an arrow up), a third time for the rows as they were given, here what needs you first. An unsorted column shows a faint up-and-down only under the pointer. `sortable: true` compares the cells (words A to Z with their figures in order, numbers, dates; an empty cell last either way); a function compares two rows your way, as Status does in the order of the work. `sortFirst: 'descending'` starts Updated with the newest. The sorted column's header says which way to a screen reader (`aria-sort`). Leave `sort` out and the table keeps its own; give `sort` and `onSortChange` to keep it yourself.
```jsx
import React from 'react';
import { Table, Tag } from '@nurvus/ui';

// A day's runs, in the order the page gives them: what needs you first.
const runs = [
  { id: 1, run: 'Pylon sign, 165 Glasgow St', requested: 'Patty Park', runner: 'Dana Diaz', status: 'review', due: '2026-12-16T09:00', updated: '2026-12-15T16:40' },
  { id: 2, run: 'Cabinet sign, 5018 N Market St', requested: 'Chris Cole', runner: 'Rick Ruiz', status: 'progress', due: '2026-12-16T11:30', updated: '2026-12-11T10:05' },
  { id: 3, run: 'Menu board, 1310 N Hamilton St', requested: 'Zoe Zhang', runner: 'Rick Ruiz', status: 'changes', due: '2026-12-16T15:00', updated: '2026-12-14T08:20' },
  { id: 4, run: 'Banner, Harbor Market', requested: 'Ann Abel', runner: '', status: 'open', due: '2026-12-16T13:00', updated: '2026-12-13T12:00' },
];

// The order of the work, for Status.
const STATUS = { open: ['Open', 'neutral', 0], progress: ['In progress', 'info', 1], changes: ['Changes requested', 'warning', 2], review: ['Ready for review', 'accent', 3] };
const time = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const day = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const columns = [
  { dataKey: 'run', title: 'Run', sortable: true },
  { dataKey: 'requested', title: 'Requested by', sortable: true },
  { dataKey: 'runner', title: 'Runner', sortable: true, render: (name) => name || <span style={{ color: 'var(--nv-text-muted)' }}>Not taken</span> },
  {
    dataKey: 'status',
    title: 'Status',
    sortable: (a, b) => STATUS[a.status][2] - STATUS[b.status][2],
    render: (status) => <Tag tone={ STATUS[status][1] }>{ STATUS[status][0] }</Tag>
  },
  { dataKey: 'due', title: 'Due', sortable: true, render: time },
  { dataKey: 'updated', title: 'Updated', sortable: true, sortFirst: 'descending', render: day }
];

<Table
  columns={ columns }
  data={ runs }
/>
```

### Rows That Open, Bars, the First Few and a Total
Tables of a site's requests. A row with `children` has a button before its first cell, its chevron the wings every part that opens something draws (⌄, and ⌃ while open): pressed, the rows under it show (a browser's versions), it says so to a screen reader (`aria-expanded`), and they sort with the rest. A column's `bar` draws a bar under its cells, as long as the row's share of the largest: `bar: 'hits'` on the name measures the requests, which keep their own column. `limit` shows the first rows and "Show all" under them. `footer` adds rows under them all, never sorted (the total). Numbers line up on the right with the column's own `style`.
```jsx
import { Table } from '@nurvus/ui';

// Made up: browsers, and the versions under each.
const browsers = [
  { key: 'chrome', name: 'Chrome', hits: 120, visitors: 30, children: [{ name: 'Chrome 131', hits: 90, visitors: 22 }, { name: 'Chrome 130', hits: 30, visitors: 8 }] },
  { key: 'safari', name: 'Safari', hits: 80, visitors: 21, children: [{ name: 'Safari 18', hits: 64, visitors: 17 }, { name: 'Safari 17', hits: 16, visitors: 4 }] },
  { key: 'firefox', name: 'Firefox', hits: 20, visitors: 5, children: [{ name: 'Firefox 133', hits: 20, visitors: 5 }] },
  { key: 'edge', name: 'Edge', hits: 9, visitors: 2 },
  { key: 'other', name: 'Others', hits: 4, visitors: 1 },
];
const number = { style: { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } };
const fmt = (n) => n.toLocaleString('en-US');

<Table
  columns={ [
    { dataKey: 'name', title: 'Browser', sortable: true, bar: 'hits' },
    { dataKey: 'hits', title: 'Requests', sortable: true, sortFirst: 'descending', render: fmt, ...number },
    { dataKey: 'visitors', title: 'Visitors', sortable: true, sortFirst: 'descending', render: fmt, ...number },
  ] }
  data={ browsers }
  limit={ 3 }
  footer={ [{ name: 'Total (5 browsers)', hits: 233, visitors: 59 }] }
/>
```

### A Column Drawn Your Own Way
```jsx
import React from 'react';
import { Table } from '@nurvus/ui';

// mock data provided from https://www.mockaroo.com/

const data = [
  {
    id: 1,
    Car: "Lexus",
    Amount: 3347
  },
  {
    id: 2,
    Car: "Buick",
    Amount: 3632
  },
  {
    id: 3,
    Car: "Dodge",
    Amount: 1464
  },
  {
    id: 4,
    Car: "MINI",
    Amount: -2887
  },
  {
    id: 5,
    Car: "Pontiac",
    Amount: 1317
  },
  {
    id: 6,
    Car: "Maserati",
    Amount: 2814
  },
  {
    id: 7,
    Car: "Scion",
    Amount: -4233
  },
  {
    id: 8,
    Car: "Infiniti",
    Amount: 2188
  },
  {
    id: 9,
    Car: "GMC",
    Amount: 4898
  },
  {
    id: 10,
    Car: "Infiniti",
    Amount: 3023
  }
];

const dataWithBalance = data.reduce((acc, obj, i) => {
  let Balance = 0;
  if (acc.length) {
    Balance = acc[acc.length-1].Balance;
  }

  return [
    ...acc,
    {
      ...obj,
      Balance: Balance + obj.Amount
    }
  ]
}, []);

const columns = [
  {
    dataKey: 'Car'
  },
  {
    dataKey: 'Amount',
    style: {
      textAlign: 'right'
    },
    render: (val, key, props) => {
      // Theme roles, so the colors pass contrast in every theme.
      let color = 'var(--nv-success)';

      if (val < 0) {
        color = 'var(--nv-danger)';
      }

      return (
        <span style={{ color }}>
         { val }
        </span>
      );
    }
  },
  {
    dataKey: 'Balance',
    style: {
      textAlign: 'right'
    }
  }
];

<Table
  columns={ columns }
  data={ dataWithBalance }
/>
```
### Plain, Inside a Card
`variant="plain"` takes the frame, the fill and the tinted header away and leaves the hairlines: for a table inside a [Panel](#/Components/Panel), which is already a frame, where a second frame would box the rows twice. The type is one step smaller, so more rows fit.
```jsx
import { Panel, Table } from '@nurvus/ui';

<Panel title="Recent Visits" titleLevel={ 2 } subtitle="Newest first">
  <Table
    variant="plain"
    columns={ [{ dataKey: 'when', title: 'When' }, { dataKey: 'from', title: 'From' }, { dataKey: 'country', title: 'Country' }, { dataKey: 'device', title: 'Device' }] }
    data={ [
      { when: 'Sat, Dec 26, 9:52 PM', from: 'Direct', country: 'United States', device: 'Desktop' },
      { when: 'Fri, Dec 25, 10:10 PM', from: 'A search', country: 'Switzerland', device: 'Desktop' },
      { when: 'Fri, Dec 25, 8:25 PM', from: 'Direct', country: 'Brazil', device: 'Phone' },
    ] }
  />
</Panel>
```

### A Row of Actions on Each File
A list of files to open, in FieldRun's Files for the Visit. The file's name is the link that opens it, its icon before it; what it is, in words, or a quiet "Not said"; its size; Edit and Remove at the row's end, ghosts, so a row of them stays quiet. Remove asks first. Their column's header has no words: `title: ''`, with `label: 'Actions'` for screen readers.
```jsx
import React from 'react';
import { Table, Link, Icon, Button } from '@nurvus/ui';

const files = [
  { id: 1, name: 'site-plan-rev-c.pdf', kind: 'file', description: 'Site plan, revision C', size: '2.4 MB' },
  { id: 2, name: 'IMG_1348.jpg', kind: 'image', description: 'The shot we want of the sign', size: '836 KB' },
  { id: 3, name: 'permit-2026-0412.pdf', kind: 'file', description: '', size: '410 KB' },
];

const columns = [
  {
    dataKey: 'name',
    title: 'File',
    render: (name, key, row) => (
      <Link href="#" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
        <Icon name={ row.kind } size={ 18 } />
        { name }
      </Link>
    )
  },
  {
    dataKey: 'description',
    title: 'What it is',
    render: (description) => description || <span style={{ color: 'var(--nv-text-muted)' }}>Not said</span>
  },
  { dataKey: 'size', title: 'Size' },
  {
    dataKey: 'id',
    title: '',
    label: 'Actions',
    style: { textAlign: 'right' },
    render: (id, key, row) => (
      <span style={{ display: 'inline-flex', gap: '0.25rem' }}>
        <Button type="ghost" size="small" icon="edit" aria-label={ `Edit what ${row.name} is` }>Edit</Button>
        <Button type="ghost" size="small" tone="danger" aria-label={ `Remove ${row.name}` }>Remove</Button>
      </span>
    )
  }
];

<Table
  columns={ columns }
  data={ files }
/>
```
