import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import Dropdown from './Dropdown';
import Icon from './Icon';
import '../components/LanguageSwitcher/LanguageSwitcher.scss';

/** One language: its code, its name in its own words, and where the page is in it. As the React LanguageSwitcher's. */
export interface LanguageSwitcherLanguage {
  /** Its code (BCP 47: 'en', 'ja', 'tr', 'pt-BR'): the link's hreflang and its name's lang. */
  code: string;
  /** Its name in its own language (its endonym): 'English', '日本語', 'Türkçe'. Never a flag. */
  name: string;
  /** This page in that language: '/', '/ja/', '/tr/'. */
  href: string;
}

export interface LanguageSwitcherProps extends ElementProps {
  /** The languages, in the same order on every page: the current one keeps its place. */
  languages?: LanguageSwitcherLanguage[];
  /** 'row' (the default): every name side by side. 'menu': one button saying the current language, opening a menu of them all. 'globe': the same menu from a globe and the current code (EN). */
  variant?: 'row' | 'menu' | 'globe';
  /** 'menu' and 'globe': which edge of the button the menu lines up with. Defaults to 'end'. */
  align?: 'start' | 'end';
  /** 'menu' and 'globe': names the button and the menu ("<id>-button", "<id>-menu"). Defaults to "language". */
  id?: string;
  /** The code of the language this page is in: its name is marked, with `aria-current="page"`. */
  current?: string;
  /** What screen readers call the navigation, in the page's language: 'Language', '言語', 'Dil'. */
  label?: string;
  /** Called with a language's code when its name is pressed, and the click; `event.preventDefault()` keeps the link from opening. */
  onChange?: (code: string, event: MouseEvent) => void;
}

/**
 * The languages a page is in, each named in its own language and linked to the page in it, the page's own marked. The
 * same markup as the React LanguageSwitcher: a `<nav>` named by `label`, a list of links with `hreflang`, `lang` and
 * `aria-current="page"` on the current one, the dots drawn by CSS. update({ current }) marks another.
 */
export default function LanguageSwitcher(props: LanguageSwitcherProps = {}): NurvusElement<HTMLElement, LanguageSwitcherProps> {
  return updatable(({ languages = [], current, label = 'Language', variant = 'row', align = 'end', id = 'language', onChange, className, ...rest }: LanguageSwitcherProps) => (variant === 'menu' || variant === 'globe') ? spawn<HTMLElement>({
    'aria-label': label,
    className: classNames(className, 'language-switcher', CONSTANT.CLASS_PREFIX),
    'data-variant': variant,
    ...rest,
    tag: 'nav',
    // As the React one: a Dropdown, each language a menu item in its own words, a check on the current one; a pick
    // goes to its href unless onChange prevents it.
    children: Dropdown({
      id,
      type: 'ghost',
      size: 'small',
      align,
      label: variant === 'globe'
        ? spawn({ tag: 'span', className: 'language-switcher-globe', translate: 'no', children: [
          Icon({ name: 'globe', size: 18 }),
          spawn({ tag: 'span', className: 'language-switcher-code', 'aria-hidden': 'true', children: String(current || '').toUpperCase() }),
          spawn({ tag: 'span', className: 'language-switcher-name', lang: current, children: (languages.find((l) => l.code === current) || { name: current }).name }),
        ] })
        : spawn({ tag: 'span', lang: current, translate: 'no', children: (languages.find((l) => l.code === current) || { name: current }).name }),
      items: languages.map((language) => ({
        label: spawn({ tag: 'span', lang: language.code, translate: 'no', children: language.name }),
        checked: language.code === current,
        onSelect: (event: MouseEvent) => {
          if (onChange) onChange(language.code, event);
          if (!event.defaultPrevented && language.code !== current && language.href) window.location.assign(language.href);
        },
      })),
    } as any),
  }) : spawn<HTMLElement>({
    'aria-label': label,
    className: classNames(className, 'language-switcher', CONSTANT.CLASS_PREFIX),
    ...rest,
    tag: 'nav',
    children: {
      tag: 'ul',
      className: 'language-switcher-list',
      role: 'list',
      children: languages.map((language) => ({
        tag: 'li',
        className: 'language-switcher-item',
        children: {
          tag: 'a',
          className: 'language-switcher-link',
          href: language.href,
          hreflang: language.code,
          lang: language.code,
          translate: 'no',
          'aria-current': language.code === current ? 'page' : undefined,
          onClick: onChange ? (event: MouseEvent) => onChange(language.code, event) : undefined,
          children: language.name,
        },
      })),
    },
  }), props);
}
