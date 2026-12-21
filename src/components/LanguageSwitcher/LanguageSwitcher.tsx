import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import './LanguageSwitcher.scss';

/** One language: its code, its name in its own words, and where the page is in it. */
export interface LanguageSwitcherLanguage {
  /**
   * Its code (BCP 47: 'en', 'ja', 'tr', 'pt-BR'). It is the link's hreflang and its name's lang, so a screen reader
   * says 日本語 in Japanese and Türkçe in Turkish, and the code that `current` and `onChange` use.
   */
  code: string;
  /** Its name in its own language (its endonym): 'English', '日本語', 'Türkçe'. Never a flag: a language is not a country. */
  name: string;
  /** This page in that language: '/', '/ja/', '/tr/'. */
  href: string;
}

export interface LanguageSwitcherProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** The languages, in the same order on every page: the current one keeps its place, it does not move to the front. */
  languages: LanguageSwitcherLanguage[];
  /** The code of the language this page is in. Its name is marked: the text colour, bolder, the accent's bar under it, and `aria-current="page"`. */
  current: string;
  /** What screen readers call the navigation, in the page's language: 'Language', '言語', 'Dil'. */
  label?: string;
  /**
   * Called with a language's code when its name is pressed (the current one's too), and the click. The link still
   * opens that page; `event.preventDefault()` stops it, for an app that changes its language without loading a page.
   */
  onChange?: (code: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * The languages a page is in, each named in its own words: English · 日本語 · Türkçe. Each is a link to this page in
 * that language; the page's own is marked by the text colour, a bolder weight and the accent's bar under it. A `<nav>`
 * landmark named by `label`, holding a list of real links: each has its `hreflang` and its name its `lang`, the current
 * one `aria-current="page"`, and the dots between them are drawn, so a screen reader skips them. Each name is 24 tall
 * and as wide as its words; on a touch screen it reaches 44 tall to the finger. Any other prop goes on the `<nav>`.
 */
export default function LanguageSwitcher({
  languages = [],
  current,
  label = 'Language',
  onChange,
  className,
  ...restProps
}: LanguageSwitcherProps) {
  return (
    <nav
      aria-label={ label }
      className={ classNames(className, 'language-switcher', CONSTANT.CLASS_PREFIX) }
      { ...restProps }
    >
      { /* role="list": Safari stops calling a list a list when its bullets are taken away. */ }
      <ul className="language-switcher-list" role="list">
        { languages.map((language) => (
          <li key={ language.code } className="language-switcher-item">
            { /* translate="no": a page put through a translator keeps each name in its own language. */ }
            <a
              className="language-switcher-link"
              href={ language.href }
              hrefLang={ language.code }
              lang={ language.code }
              translate="no"
              aria-current={ language.code === current ? 'page' : undefined }
              onClick={ onChange ? (event) => onChange(language.code, event) : undefined }
            >
              { language.name }
            </a>
          </li>
        )) }
      </ul>
    </nav>
  );
}
