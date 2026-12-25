A count that shows it has changed. Only the digits that changed roll, as on an odometer: a higher value comes down from the top while the old digit leaves down, a lower one the other way. Use it for every count that changes while people watch: how many are selected, how many notes a label has, a total. One time, 0.3s, for all of them, so two counts side by side never move at different speeds.

### One More, One Fewer
Press One More and One Fewer. From 9 to 10 the count gains a digit: that place opens over the same 0.3s, so the word beside it slides and does not jump. Digits are tabular (one width each), so a change of value alone never moves what is beside it. First shown, a value is simply there.
```jsx
import React from 'react';
import { Button, Layout, RollingNumber, Text } from '@nurvus/ui';

function Count() {
  const [count, setCount] = React.useState(8);
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
      <Button type="secondary" size="small" disabled={ count <= 0 } onClick={ () => setCount(count - 1) }>One Fewer</Button>
      <Button type="secondary" size="small" onClick={ () => setCount(count + 1) }>One More</Button>
      <Text><RollingNumber value={ count } /> selected</Text>
    </Layout>
  );
}

<Count />
```

```js respawn
import { Button, Layout, RollingNumber, Text } from '@nurvus/ui/respawn';

let count = 8;
// update() builds the number again: the digits that changed roll from what it showed before.
let number = RollingNumber({ value: count });
const set = (next) => {
  count = next;
  number = number.update({ value: count });
  fewer.disabled = count <= 0;
};
const fewer = Button({ type: 'secondary', size: 'small', onClick: () => set(count - 1), children: 'One Fewer' });
const more = Button({ type: 'secondary', size: 'small', onClick: () => set(count + 1), children: 'One More' });

document.getElementById('app').append(
  Layout({ display: 'flex', alignItems: 'center', itemSpacing: 16, children: [fewer, more, Text({ children: [number, ' selected'] })] }),
);
```

### Big Jumps, and Thousands Marks
A jump moves every digit that differs, each in its own place, in the same 0.3s: it does not count up through the values between. `format` writes the number your way (thousands marks); places line up from the right, so a mark keeps its seat.
```jsx
import React from 'react';
import { Button, Layout, RollingNumber, Title } from '@nurvus/ui';

function Total() {
  const [total, setTotal] = React.useState(987);
  return (
    <Layout itemSpacing={ 16 }>
      <Title level={ 2 }><RollingNumber value={ total } format={ (value) => value.toLocaleString('en-US') } /></Title>
      <Layout display="flex" alignItems="center" itemSpacing={ 8 } style={ { flexWrap: 'wrap' } }>
        <Button type="secondary" size="small" onClick={ () => setTotal(total + 1) }>Add 1</Button>
        <Button type="secondary" size="small" onClick={ () => setTotal(total + 13) }>Add 13</Button>
        <Button type="secondary" size="small" onClick={ () => setTotal(total + 1250) }>Add 1,250</Button>
        <Button type="secondary" size="small" onClick={ () => setTotal(Math.max(0, total - 500)) }>Take 500</Button>
      </Layout>
    </Layout>
  );
}

<Total />
```

```js respawn
import { Button, Layout, RollingNumber, Title } from '@nurvus/ui/respawn';

let total = 987;
const format = (value) => value.toLocaleString('en-US');
let number = RollingNumber({ value: total, format });
const by = (step) => () => {
  total = Math.max(0, total + step);
  number = number.update({ value: total });
};

document.getElementById('app').append(
  Layout({
    itemSpacing: 16,
    children: [
      Title({ level: 2, children: number }),
      Layout({
        display: 'flex',
        alignItems: 'center',
        itemSpacing: 8,
        style: { flexWrap: 'wrap' },
        children: [
          Button({ type: 'secondary', size: 'small', onClick: by(1), children: 'Add 1' }),
          Button({ type: 'secondary', size: 'small', onClick: by(13), children: 'Add 13' }),
          Button({ type: 'secondary', size: 'small', onClick: by(1250), children: 'Add 1,250' }),
          Button({ type: 'secondary', size: 'small', onClick: by(-500), children: 'Take 500' }),
        ],
      }),
    ],
  }),
);
```

### In a Badge
[Badge](#/Components/Badge) takes `animate`, and its number rolls the same way, "+2" and "99+" included.
```jsx
import React from 'react';
import { Badge, Button, Icon, Layout } from '@nurvus/ui';

function Unread() {
  const [count, setCount] = React.useState(9);
  return (
    <Layout display="flex" alignItems="center" itemSpacing={ 16 }>
      <Badge count={ count } animate label={ `${count} unread` }><Icon name="bell" size={ 24 } /></Badge>
      <Button type="secondary" size="small" onClick={ () => setCount(count + 1) }>One More <Badge count={ count } animate /></Button>
      <Button type="ghost" size="small" onClick={ () => setCount(Math.max(1, count - 1)) }>One Fewer</Button>
    </Layout>
  );
}

<Unread />
```

```js respawn
import { Badge, Button, Icon, Layout } from '@nurvus/ui/respawn';

let count = 9;
let bell = Badge({ count, animate: true, label: `${count} unread`, children: Icon({ name: 'bell', size: 24 }) });
let inButton = Badge({ count, animate: true });
const set = (next) => {
  count = next;
  bell = bell.update({ count, label: `${count} unread` });
  inButton = inButton.update({ count });
};

document.getElementById('app').append(
  Layout({
    display: 'flex',
    alignItems: 'center',
    itemSpacing: 16,
    children: [
      bell,
      Button({ type: 'secondary', size: 'small', onClick: () => set(count + 1), children: ['One More ', inButton] }),
      Button({ type: 'ghost', size: 'small', onClick: () => set(Math.max(1, count - 1)), children: 'One Fewer' }),
    ],
  }),
);
```

The value is always there as plain text: that is what screen readers read, what is selected and what is copied, once. The rolling digits are drawn over it and hidden from all three. A count that changes is not announced (it is not a live region): the thing that changed it says so, a toast or the control's own state. When the device asks for less motion, the new value is simply there. The time and curve are the one copy on [Motion](#/Foundations/Motion) (Rolling number).
