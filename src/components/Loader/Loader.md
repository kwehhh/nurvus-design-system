### Size
The light is the logo's Pulse (see [Brand](#/Foundations/Brand)). It is 2em by default, so it sizes with the text around it.
```jsx
import { Layout, Loader } from '@nurvus/ui';

<Layout display="flex" alignItems="center" itemSpacing={ 32 }>
  <Loader size="1em" />
  <Loader />
  <Loader size={ 48 } />
  <Loader size={ 96 } id="big-loader" label="Loading your workspace" />
</Layout>
```

### With a Label
With `showLabel` the label shows beside it. Name what is loading where it helps: "Loading photos" says more than "Loading".
```jsx
import { Button, Layout, Loader, Text } from '@nurvus/ui';

const Fetch = () => {
  const [loading, setLoading] = React.useState(true);
  return (
    <Layout itemSpacing={ 12 }>
      { loading ? <Loader label="Loading photos" showLabel /> : <Text>12 photos</Text> }
      <div><Button size="small" type="secondary" onClick={ () => setLoading(!loading) }>{ loading ? 'Finish' : 'Load again' }</Button></div>
    </Layout>
  );
};
<Fetch />
```

```js respawn
import { Button, Layout, Loader, Text, spawn } from '@nurvus/ui/respawn';

// Finish swaps the loader for what loaded; Load again brings it back.
let loading = true;
const status = () => (loading ? Loader({ label: 'Loading photos', showLabel: true }) : Text({ children: '12 photos' }));
let shown = status();
const button = Button({
  size: 'small',
  type: 'secondary',
  onClick: () => {
    loading = !loading;
    const next = status();
    shown.replaceWith(next);
    shown = next;
    button.update({ children: loading ? 'Finish' : 'Load again' });
  },
  children: 'Finish',
});

document.getElementById('app').append(Layout({ itemSpacing: 12, children: [shown, spawn({ tag: 'div', children: button })] }));
```

From about 64 pixels the segments look better with the logo's gradients: give it an `id` and they are drawn with gradients named after it.
