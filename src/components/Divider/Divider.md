### Between Sections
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

### With a Label
Where a stream of things changes day or group, the words at the rule's start and the rule running on after them: a conversation's messages, Thursday's then Saturday's. Screen readers hear a separator named by the words.
```jsx
import { Divider, Text } from '@nurvus/ui';

<div style={ { maxWidth: 420 } }>
  <Divider spacing={ 16 } label="Thursday, December 4" />
  <Text>On site now. Light is better this morning.</Text>
  <Divider spacing={ 16 } label="Saturday, December 6" />
  <Text>Can you also shoot the electrical box at the base?</Text>
</div>
```

### A Choice: Or
`labelAlign="center"` puts the words in the middle with the rule on both sides: between two ways to do one thing, as "or" between signing in with a password and with an emailed link, where an "or" at the start reads awkwardly.
```jsx
import { Button, Divider } from '@nurvus/ui';

<div style={ { display: 'grid', maxWidth: 360 } }>
  <Button type="primary">Sign In</Button>
  <Divider spacing={ 16 } label="or" labelAlign="center" />
  <Button type="secondary">Email Me a Sign-In Link</Button>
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

### In a Card
Inside one card, between two groups that are not the same kind of thing: 16, the room for groups inside a section.
```jsx
import { Divider, Panel, Text } from '@nurvus/ui';

<Panel style={ { maxWidth: 420 } }>
  <Text variant="body">Notifications by email</Text>
  <Divider spacing={ 16 } />
  <Text variant="body">Notifications on this device</Text>
</Panel>
```
