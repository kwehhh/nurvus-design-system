import React from 'react';
import ThemeToggle from './ThemeSwitcher';
import { LanguageSwitcher, NavToggle, Tooltip, modKey } from '@nurvus/ui';
import { LANGUAGES, getLang, setLang, t } from '../i18n';
import { hrefIn } from '../router';
import { useNavButton } from './navButton';
import Logo, { Wordmark } from './Logo';
import Search from './Search';
import { useBrandFx, Burst } from './brandFx';
// The one copy of how parts move: the brand fades as a Tooltip does (a small label that comes and goes).
import motion from '../../../src/styles/motion.json';

const REPO_URL = 'https://github.com/kwehhh/nurvus-design-system';
const NPM_URL = 'https://www.npmjs.com/package/@nurvus/ui';

/**
 * GitHub's mark (their logo, used as they allow: a link to GitHub). Not one of
 * our icons, but drawn to their size: the viewBox has the 24-unit grid's
 * 2-unit margin, so the mark fills the same 20-unit live area as our icons.
 */
function GitHubMark() {
  return (
    <svg className="dx-github-mark" viewBox="-2 -2 28 28" width="20" height="20" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

/** The newest @nurvus/ui on npm when this site was built (docs/vite.config.js), or null. */
const BUILT_WITH = typeof __NURVUS_VERSION__ !== 'undefined' ? __NURVUS_VERSION__ : null;

/** Is version a newer than b? "0.1.0-alpha.76" > "0.1.0-alpha.75"; 0.1.0 > any 0.1.0 alpha. */
export function newerVersion(a, b) {
  if (!b) return true;
  const [aBase, aPre] = String(a).split('-');
  const [bBase, bPre] = String(b).split('-');
  const x = aBase.split('.').map(Number);
  const y = bBase.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  if (!aPre || !bPre) return !aPre && !!bPre;
  return Number(aPre.split('.').pop()) > Number(bPre.split('.').pop());
}

/**
 * The newest @nurvus/ui on npm. package.json holds only the BASE version (CI
 * sets the alpha number while publishing), so it would show a stale label.
 * Starts on the version written in when the site was built, so the label is
 * there with the header (without it the label shows nothing until npm
 * answers). npm is still asked quietly: a release since the build moves it
 * on, and a slow npm read (one can lag a publish by minutes) never moves it
 * back. A build that couldn't reach npm shows nothing until npm answers, and
 * stays empty if npm can't be reached either: package.json's number is only
 * the base CI publishes from (shown, it would read v0.1.0-alpha.1, so an empty
 * label is better).
 */
export function useLatestVersion() {
  const [version, setVersion] = React.useState(BUILT_WITH);
  React.useEffect(() => {
    let live = true;
    fetch('https://registry.npmjs.org/@nurvus/ui/latest')
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((latest) => { if (live && latest.version) setVersion((now) => (newerVersion(latest.version, now) ? latest.version : now)); })
      .catch(() => { /* npm unreachable: keep what the build wrote in, or nothing */ });
    return () => { live = false; };
  }, []);
  return version;
}

/**
 * The site header: menu button, brand (the logo assembles when the site
 * opens; hover and click effects in brandFx.jsx), search (center), version,
 * theme menu, GitHub. Pause Motion is in the footer (Footer.jsx).
 * `navShown`: whether the navigation is showing (the sidebar on a desktop, the
 * drawer on a phone); the button toggles it.
 */
export default function Header({ onMenu, navShown, phone, flow = false, onQuery }) {
  const version = useLatestVersion();
  // See-through over the front page: solid again once the page scrolls.
  const [scrolled, setScrolled] = React.useState(false);
  // On the front page the big logo and name are the page's own, so the header's are put away until they have gone
  // under the header (the name's foot at the header's foot): one brand in view at a time. They keep their room, so
  // nothing in the header moves; while put away the link takes no focus, no pointer and is not read.
  const [brandAway, setBrandAway] = React.useState(flow);
  const headerRef = React.useRef(null);
  React.useEffect(() => {
    if (!flow) { setBrandAway(false); return undefined; }
    const on = () => {
      setScrolled(window.scrollY > 4);
      const name = document.querySelector('.hh-name');
      const foot = headerRef.current ? headerRef.current.getBoundingClientRect().bottom : 0;
      // Before the page has drawn its name: put away at the top, shown further down.
      setBrandAway(name ? name.getBoundingClientRect().bottom > foot : window.scrollY <= 4);
    };
    on();
    // Once more when the page under the header has been laid out (it is drawn after the header).
    const frame = requestAnimationFrame(on);
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [flow]);
  const away = flow && brandAway;
  const fx = useBrandFx();
  const desktopButton = useNavButton();
  const mod = modKey();
  return (
    <header className="dx-header" ref={ headerRef } data-flow={ flow || undefined } data-scrolled={ flow ? scrolled : undefined }>
      <div className="dx-header-start">
        { /* The hamburger (Slide, asymmetric lines), or on a desktop the sidebar
            icon that navButton.js gives. ⌘B / Ctrl+B toggles it (App.jsx); the tooltip shows
            the keys, and aria-keyshortcuts tells assistive technology. */ }
        <Tooltip id="dx-nav-tip" content={ navShown ? t('Hide sidebar') : t('Show sidebar') } shortcut={ phone ? undefined : [mod, 'B'] } align="start">
          <NavToggle
            open={ navShown }
            variant={ phone ? 'hamburger' : desktopButton }
            morph="slide"
            lines="asymmetric"
            label="sidebar"
            controls="dx-sidebar"
            aria-keyshortcuts={ mod === '⌘' ? 'Meta+B' : 'Control+B' }
            onClick={ onMenu }
          />
        </Tooltip>
        <a
          className="dx-brand nv-brand-fx"
          href="#/"
          data-hidden={ away || undefined }
          aria-hidden={ away || undefined }
          tabIndex={ away ? -1 : undefined }
          style={ { '--dx-brand-in': `${motion.tooltip.show.ms}ms`, '--dx-brand-out': `${motion.tooltip.hide.ms}ms`, '--dx-brand-ease': motion.tooltip.show.easing } }
          { ...fx }
        >
          <span className="nv-brand-mark-wrap"><Logo id="dx-brand-logo" motion="assemble" tone="mono" className="dx-brand-mark" /><Burst /></span>
          <Wordmark />
        </a>
      </div>
      <Search id="dx-search" shortcut className="dx-search-header" onQuery={ onQuery } />
      <div className="dx-header-tools">
        { /* The site's languages: a globe and the code in use (six names side by side would take the header). Each
            links to this same page in its language; English is the address without a prefix. */ }
        <LanguageSwitcher
          className="dx-language"
          variant="globe"
          id="dx-language"
          label={ t('Language') }
          current={ getLang() }
          languages={ LANGUAGES.map((l) => ({ ...l, href: hrefIn(l.code) })) }
          onChange={ (code) => setLang(code) }
        />
        { version && (
          <a className="nv-version-link" href={ NPM_URL } target="_blank" rel="noopener noreferrer" title="Latest @nurvus/ui on npm">
            v{ version }
          </a>
        ) }
        <ThemeToggle />
        <a className="nv-icon-link" href={ REPO_URL } target="_blank" rel="noopener noreferrer" aria-label="NURVUS UI on GitHub (opens in a new tab)" title="View the source on GitHub">
          <GitHubMark />
        </a>
      </div>
    </header>
  );
}
