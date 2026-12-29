import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Dropdown from '../Dropdown/Dropdown';
import Icon from '../Icon/Icon';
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
  /**
   * How the languages are offered. 'row' (the default): every name side by side, for two to five. 'menu': one button
   * saying the current language's name, which opens a menu of them all, for six or more or a crowded header.
   * 'globe': the same menu from the smallest button, a globe and the current code (EN), where a header has no room
   * for a name.
   */
  variant?: 'row' | 'menu' | 'globe';
  /** 'menu' and 'globe': which edge of the button the menu lines up with. Defaults to 'end' (a header's right). */
  align?: 'start' | 'end';
  /** 'menu' and 'globe': names the button and the menu ("<id>-button", "<id>-menu"). Defaults to "language"; give each switcher on a page its own. */
  id?: string;
  /** The code of the language this page is in. Its name is marked: the text colour, bolder, the accent's bar under it, and `aria-current="page"`. */
  current: string;
  /** What screen readers call the navigation, in the page's language: 'Language', '言語', 'Dil'. */
  label?: string;
  /**
   * Called with a language's code when its name is pressed (the current one's too), and the click. The link still
   * opens that page; `event.preventDefault()` stops it, for an app that changes its language without loading a page.
   * In a menu the names are menu items: a pick goes to the language's `href` unless the event is prevented.
   */
  onChange?: (code: string, event: React.MouseEvent<HTMLElement>) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * The languages a page is in, each named in its own words: English · 日本語 · Türkçe. Each is a link to this page in
 * that language; the page's own is marked by the text colour, a bolder weight and the accent's bar under it. A `<nav>`
 * landmark named by `label`, holding a list of real links: each has its `hreflang` and its name its `lang`, the current
 * one `aria-current="page"`, and the dots between them are drawn, so a screen reader skips them. Each name is 24 tall
 * and as wide as its words; on a touch screen it reaches 44 tall to the finger. Any other prop goes on the `<nav>`.
 *
 * `variant="menu"` and `variant="globe"` offer the same languages from one button (a Dropdown: its keys, its menu that
 * stays inside the window), each still in its own words, a check on the current one.
 */
export default function LanguageSwitcher({
  languages = [],
  current,
  label = 'Language',
  variant = 'row',
  align = 'end',
  id = 'language',
  onChange,
  className,
  ...restProps
}: LanguageSwitcherProps) {
  if (variant === 'menu' || variant === 'globe') {
    const now = languages.find((language) => language.code === current);
    return (
      <nav
        aria-label={ label }
        className={ classNames(className, 'language-switcher', CONSTANT.CLASS_PREFIX) }
        data-variant={ variant }
        { ...restProps }
      >
        <Dropdown
          id={ id }
          type="ghost"
          size="small"
          align={ align }
          label={ variant === 'globe' ? (
            // The letters are for the eye; a screen reader hears the language's name, in its own language.
            <span className="language-switcher-globe" translate="no">
              <Icon name="globe" size={ 18 } />
              <span className="language-switcher-code" aria-hidden="true">{ String(current || '').toUpperCase() }</span>
              <span className="language-switcher-name" lang={ now ? now.code : undefined }>{ now ? now.name : current }</span>
            </span>
          ) : (
            <span lang={ now ? now.code : undefined } translate="no">{ now ? now.name : current }</span>
          ) }
          items={ languages.map((language) => ({
            label: <span lang={ language.code } translate="no">{ language.name }</span>,
            checked: language.code === current,
            onSelect: (event: React.MouseEvent<HTMLElement>) => {
              if (onChange) onChange(language.code, event);
              if (!event.defaultPrevented && language.code !== current && language.href) window.location.assign(language.href);
            },
          })) }
        />
      </nav>
    );
  }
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
