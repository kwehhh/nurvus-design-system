Say what is not here as a plain fact, then the one way out. Two cases: nothing yet ("No runs yet", with the action that makes the first) and nothing matches ("No runs match", with the action that clears the filters). Put it where the list would be, inside the same frame.

### Nothing Yet
```jsx
import { Button, EmptyState } from '@nurvus/ui';

<EmptyState icon="briefcase" title="No runs yet." action={ <Button icon="add">Create Run</Button> }>
  Drop a pin, write a brief, and send your first run.
</EmptyState>
```

### Nothing Matches
```jsx
import { Button, EmptyState } from '@nurvus/ui';

<EmptyState icon="search" title="No runs match." action={ <Button type="secondary">Clear Search and Filters</Button> }>
  Try fewer words, or clear the filters.
</EmptyState>
```
