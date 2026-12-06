### Between sections
Between two sections that are not the same kind of thing, when the space between them has not been enough: a team's people, then the fields its runs ask for. Not between the rows of a list; rows carry their own hairline (see [SummaryRow](#/Components/SummaryRow)).
```jsx
import { Button, Divider, Text, Title } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Title level={ 3 }>People</Title>
  <Text tone="muted">Dana Reyes, Kamil, and 2 more.</Text>
  <div style={ { marginTop: 16 } }><Button type="secondary" size="small" icon="add">Add Someone</Button></div>
  <Divider />
  <Title level={ 3 }>Run fields</Title>
  <Text tone="muted">What every run asks for, on top of the address.</Text>
</div>
```

### Spacing
`spacing={ 16 }` for groups inside one section; 32, the default, between sections ([Spacing](#/Foundations/Spacing)).
```jsx
import { Divider, Text } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Text>Notifications by email</Text>
  <Divider spacing={ 16 } />
  <Text>Notifications on this device</Text>
</div>
```
