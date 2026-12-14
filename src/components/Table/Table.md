### Rows and Columns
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
### A Row of Actions on Each File
A list of files to open, in FieldRun's Files for the Visit (John, 13 Dec 2026: "This table example is also perfect... add it to nurvus as an example"). The file's name is the link that opens it, its icon before it; what it is, in words, or a quiet "Not said"; its size; Edit and Remove at the row's end, ghosts, so a row of them stays quiet. Remove asks first.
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
