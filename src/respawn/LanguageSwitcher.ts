import classNames from 'classnames';
import CONSTANT from '../constants';
import { spawn, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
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
  return updatable(({ languages = [], current, label = 'Language', onChange, className, ...rest }: LanguageSwitcherProps) => spawn<HTMLElement>({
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
