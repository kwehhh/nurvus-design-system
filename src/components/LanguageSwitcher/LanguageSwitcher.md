For a site or an app in more than one language: johnyagiz.dev in English, Japanese and Turkish, its switcher at the top right (John, 21 Dec 2026, of the draft on his questionnaire: "does the switcher exist? or can we make it as a nurvus compoentn"). `languages` are the languages, each with its `code`, its `name` and its `href`; `current` is the code of the page's own; `label` names the navigation in the page's language.

- **Each language in its own words**: English, 日本語, Türkçe, not English, Japanese, Turkish. A reader looking for their language finds it in the script they read, whatever the page is in now.
- **Never flags.** A language is not a country: Portuguese is Brazil's and Portugal's, Turkish is Turkey's and Cyprus's, and a flag says nothing to a screen reader.
- **The same order on every page.** The current language keeps its place, so the names never move under a finger or the eye.
- **A few languages, side by side**: two to five. More than that, or a list people search through, belongs in a [Select](#/Components/Select), each name still in its own language. If the names don't fit their line, they wrap, the next line starting with its dot (· Türkçe); nothing scrolls sideways.
- **Not for a setting inside a form**, saved with the rest: that is a [Select](#/Components/Select) too. This switcher goes somewhere at once, to the page in that language.

### Three Languages, Each in Its Own Words
The current one is in the text colour, bolder, with the accent's bar under it; the others are links to the same page in their language. Here a press only moves the mark (`onChange` stops the link), so this page stays where it is.
```jsx
import React from 'react';
import { LanguageSwitcher } from '@nurvus/ui';

const LANGUAGES = [
  { code: 'en', name: 'English', href: '/' },
  { code: 'ja', name: '日本語', href: '/ja/' },
  { code: 'tr', name: 'Türkçe', href: '/tr/' },
];

function Switcher() {
  const [lang, setLang] = React.useState('en');
  return (
    <LanguageSwitcher
      languages={ LANGUAGES }
      current={ lang }
      onChange={ (code, event) => { event.preventDefault(); setLang(code); } }
    />
  );
}

<Switcher />
```

```js respawn
import { LanguageSwitcher } from '@nurvus/ui/respawn';

const LANGUAGES = [
  { code: 'en', name: 'English', href: '/' },
  { code: 'ja', name: '日本語', href: '/ja/' },
  { code: 'tr', name: 'Türkçe', href: '/tr/' },
];

// A press rebuilds it in place with the new current language (update()); preventDefault keeps this page.
const switcher = LanguageSwitcher({
  languages: LANGUAGES,
  current: 'en',
  onChange: (code, event) => { event.preventDefault(); switcher.update({ current: code }).querySelector(`[lang="${code}"]`).focus(); },
});
document.getElementById('app').append(switcher);
```

### The Page You Are On
The same three names on each page, in the same order; only the mark moves. `label` is the page's own word for language, so a screen reader on the Japanese page says 言語, and on the Turkish one Dil.
```jsx
import { Layout, LanguageSwitcher, Text } from '@nurvus/ui';

const LANGUAGES = [
  { code: 'en', name: 'English', href: '/' },
  { code: 'ja', name: '日本語', href: '/ja/' },
  { code: 'tr', name: 'Türkçe', href: '/tr/' },
];

<Layout itemSpacing={ 16 }>
  <Layout itemSpacing={ 4 }>
    <Text variant="caption" tone="muted">On the English page</Text>
    <LanguageSwitcher languages={ LANGUAGES } current="en" onChange={ (code, event) => event.preventDefault() } />
  </Layout>
  <Layout itemSpacing={ 4 }>
    <Text variant="caption" tone="muted">On the Japanese page</Text>
    <LanguageSwitcher languages={ LANGUAGES } current="ja" label="言語" onChange={ (code, event) => event.preventDefault() } />
  </Layout>
  <Layout itemSpacing={ 4 }>
    <Text variant="caption" tone="muted">On the Turkish page</Text>
    <LanguageSwitcher languages={ LANGUAGES } current="tr" label="Dil" onChange={ (code, event) => event.preventDefault() } />
  </Layout>
</Layout>
```

### In a Header
At the top right, across from the site's name, where johnyagiz.dev puts it (John, 21 Dec 2026). The names have no padding at their sides, so the last one ends exactly where the header does.
```jsx
import { Layout, LanguageSwitcher, Text } from '@nurvus/ui';

<Layout display="flex" justifyContent="space-between" alignItems="center" itemSpacing={ 16 }>
  <Text variant="body" weight="semibold">John Yagiz</Text>
  <LanguageSwitcher
    languages={ [{ code: 'en', name: 'English', href: '/' }, { code: 'ja', name: '日本語', href: '/ja/' }, { code: 'tr', name: 'Türkçe', href: '/tr/' }] }
    current="en"
    onChange={ (code, event) => event.preventDefault() }
  />
</Layout>
```

### On a Phone
The same header on a 320-wide phone, the narrowest, inside the page's 16 at each side: 288 for the name and the switcher, the three names 173 of it, on one line. Narrower than that (this page on a 320 phone), the names wrap, the next line starting with its dot; nothing scrolls sideways. What is drawn stays 24 tall; on a touch screen each name reaches 44 tall and 8 to each side to the finger, invisibly, so two names' reaches never meet (the dot's 2 between them is left).
```jsx
import { Layout, LanguageSwitcher, Text } from '@nurvus/ui';

<Layout display="flex" justifyContent="space-between" alignItems="center" itemSpacing={ 16 } style={ { maxWidth: 288 } }>
  <Text variant="body" weight="semibold">John Yagiz</Text>
  <LanguageSwitcher
    languages={ [{ code: 'en', name: 'English', href: '/' }, { code: 'ja', name: '日本語', href: '/ja/' }, { code: 'tr', name: 'Türkçe', href: '/tr/' }] }
    current="ja"
    label="言語"
    onChange={ (code, event) => event.preventDefault() }
  />
</Layout>
```

### What Screen Readers and Keys Do
- **A navigation landmark**, named by `label`: "Language, navigation", then "list, 3 items". People who use one jump to it from anywhere on the page.
- **Each name is a link, said in its own language.** Its `lang` is its code, so a screen reader with that voice (VoiceOver, NVDA) says 日本語 in Japanese and Türkçe in Turkish, even on the English page (WCAG 3.1.2), and its `hreflang` says which language the page behind it is in.
- **The current one says so**: "English, current page, link" (`aria-current="page"`), not only by its look.
- **The dots are not read.** They are drawn, not typed, so there is no "middle dot" between the names.
- **Tab goes name by name, Enter opens it**, with a 2px accent ring on the one the keyboard is on.
- **A translator leaves the names alone** (`translate="no"`): a page put through one into Japanese still offers English and Türkçe, not 英語 and トルコ語.
- **React Native**: no addresses on a phone, so a press calls `onChange(code)`; each name is a button, the current one selected, and on an iPhone VoiceOver says it in its own language (`accessibilityLanguage`; Android has no way to set it yet).

### Rules
- **Every page links to every language**, the same names in the same order; the page you are on is marked, never left out.
- **Each link goes to the same page in that language** (`/ja/about/` from `/about/`), not to the other language's home page.
- **The first visit opens in the address's language.** Nothing switches on its own from the browser's language; the switcher is how a reader changes it, as on johnyagiz.dev (John, 21 Dec 2026).
- **Tell search engines too**: each page's `<head>` lists every version with `<link rel="alternate" hreflang>`, the same languages as the switcher.
