Dated entries along a line, in two forms for two uses. A **feed**, newest first: a changelog, release notes, what happened on a project. Each entry says when, small and muted ("2 days ago"), over what happened; a link at the end can lead to the whole list. A **thread** (`variant="thread"`), oldest first: a conversation and what happened around it, read forwards, as a run's page reads in FieldRun. For a card with a title, put it in a Panel.

**The rules.**

- **A feed is newest first**, a line or two each: the date says when, the words say what.
- **A thread is oldest first**, so it reads forwards and a reply box can follow it. Each day is named once, above its first entry ("Saturday, December 5"); who said it and the time share a line (on a phone the time goes above), and what they said is under it. A thing that happened rather than something said (`event`) follows the author on that line, with a smaller dot.
- **The accent dot is the reader's** (`marked`): their own words, or an entry new to them. Every other dot is the line's color.
- **Link an entry when there is more to read**, and the whole list at the end of a feed ("View changelog"). An entry with nothing behind it stays plain text.
- **A feed's dates count back from now** ("just now", "yesterday", "2 days ago", "last month"); a thread's are the time of day ("1:03 PM"). The exact date is the `<time>`'s title and its `datetime`. Words that are not a date ("Last week") are shown as they are, and `formatDate` writes your own.
- The line and the dots are drawn: a screen reader hears an ordered list of dates and words (and a thread's days, as separators named by them), nothing else.
- **A thread puts the time over who on a phone, beside who on a desk**, by the window's width (to 40em). Say `stacked` where the window is the wrong measure: a thread in a narrow column of a wide page (`stacked`), or a wide one in a narrow window (`stacked={false}`). A long name keeps the width when the time goes over it.
- **In a thread every entry has its line**, from 4 under its dot. Between entries it runs through the entry's foot to the next dot. A day's last entry (its only one too) keeps its line beside what it says, its photos too, and stops at its last words, never running on past them into nothing. An event on a desk is one line (who, what happened and when) with nothing under its dot, so a day's last event there has no line; on a phone the time goes above who, and its line runs beside the second line.

### A Changelog in a Card
```jsx
import { Panel, Timeline } from '@nurvus/ui';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

<Panel title="Latest from Our Changelog" style={ { maxWidth: 360 } }>
  <Timeline
    entries={ [
      { date: now - 2 * DAY, title: 'Export to PDF is now available', href: '#/Components/Timeline' },
      { date: now - 2 * DAY, title: 'Shared links can expire after 7 days', href: '#/Components/Timeline' },
      { date: now - 5 * DAY, title: 'Faster uploads on slow connections', href: '#/Components/Timeline' },
      { date: now - 16 * DAY, title: 'Dark mode follows your system setting', href: '#/Components/Timeline' },
    ] }
    moreHref="#/Components/Timeline"
    moreLabel="View changelog"
  />
</Panel>
```

### Activity, Without Links
An entry without `href` is plain text. The last date is words, shown as they are.
```jsx
import { Timeline } from '@nurvus/ui';

const MINUTE = 60 * 1000;
const now = Date.now();

<Timeline
  style={ { maxWidth: 360 } }
  entries={ [
    { date: now - 20 * MINUTE, title: 'Maya approved the run' },
    { date: now - 3 * 60 * MINUTE, title: '12 photos added at Front door' },
    { date: 'Last week', title: 'Run created' },
  ] }
/>
```

### A Conversation, Oldest First
`variant="thread"`: each day named once, who and when on one line, what they said under it. Your own words have the accent dot; something that happened (`event`) has a smaller one. Yesterday's last entry keeps its line beside its words and stops at them. Today's only entry is an event, one line on a desk with nothing under its dot, so no line there; on a phone the time goes above and its line runs beside the second line.
```jsx
import { Timeline } from '@nurvus/ui';

const HOUR = 60 * 60 * 1000;
const morning = new Date();
morning.setHours(9, 0, 0, 0);
const today = morning.getTime();

<Timeline
  variant="thread"
  style={ { maxWidth: 480 } }
  entries={ [
    { date: today - 25 * HOUR, author: 'Maya (you)', title: 'Run created', event: true },
    { date: today - 24 * HOUR, author: 'Maya (you)', title: 'Morning Sam, the bracket goes on the left of the door.', marked: true },
    { date: today - 23 * HOUR, author: 'Sam', title: 'Got it. Is there power at the wall already?' },
    { date: today - 22 * HOUR, author: 'Maya (you)', title: 'Yes, a junction box behind the downspout.', marked: true },
    { date: today, author: 'Sam', title: '12 photos sent', event: true },
  ] }
/>
```
