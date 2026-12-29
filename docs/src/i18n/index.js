import WORDS from './words.json';

/**
 * The languages the site's own words are in, each named in its own words, in one fixed order (LanguageSwitcher's
 * rule). English is the default and has no prefix in an address; the others are the address's first part:
 * "#/ja/Components/Tag". `zh` is Simplified Chinese, `pt` Portuguese as Brazil writes it.
 */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ja', name: '日本語' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ru', name: 'Русский' },
  { code: 'zh', name: '简体中文' },
  { code: 'pt', name: 'Português' },
];
export const DEFAULT = 'en';
const CODES = LANGUAGES.map((l) => l.code);
export const isLanguage = (code) => CODES.includes(code);

// The language in use: the address's, read before the first draw (router.js), then whatever the switcher picks.
// Nothing is saved between visits (index.html): a visit opens in its address's language, English without a prefix.
let lang = DEFAULT;
export const getLang = () => lang;
// Where the page was scrolled to when the language last changed: the same page is drawn again in the new one, and
// the reader stays where they were (App.jsx).
let scrolledTo = 0;
export const scrollAtChange = () => scrolledTo;
export const setLang = (code) => {
  const next = isLanguage(code) ? code : DEFAULT;
  if (next !== lang) scrolledTo = window.scrollY;
  lang = next;
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
};

/**
 * A word of the site's own in the language in use; the English itself where there is none yet (words.json), so a
 * missing word is never a hole. `values` fill a {name} in it: t('No page is called “{q}”.', { q }).
 */
export function t(text, values) {
  const row = WORDS[text];
  let out = (lang !== DEFAULT && row && row[lang]) || text;
  if (values) Object.keys(values).forEach((k) => { out = out.replace(`{${k}}`, values[k]); });
  return out;
}
