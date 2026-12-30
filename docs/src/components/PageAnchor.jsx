import React from 'react';
import { englishTitle } from '../i18n/pages';
import { Anchor } from '@nurvus/ui';
import { sectionOf } from '../router';
import { PAGE_BAR } from './PageBar';

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// A heading's own words: its tags (e.g. the Accessibility report's "light" and
// "22 / 22 pass") and hidden icons left out, spaces tidied. textContent ran
// them together: "Apollo Whitelight22 / 22 pass" (2026-12-01).
const headingLabel = (h) => {
  const copy = h.cloneNode(true);
  copy.querySelectorAll('.tag, [aria-hidden="true"]').forEach((x) => x.remove());
  return copy.textContent.replace(/\s+/g, ' ').trim();
};

/**
 * "On this page" beside a docs page (wide screens only): @nurvus/ui's Anchor,
 * built from the page's own section headings (h2, and h3 under them). Headings
 * without an id get one from their text. The site routes with the hash, so the
 * Anchor scrolls without writing #id into the address bar.
 *
 * A link to a section: "#/Components/Button#outline". Picking a section here writes it after the page in the address
 * bar (replaced, not added to the history, and without a route change); opening such an address scrolls to the
 * section once its heading is on the page.
 */
export default function PageAnchor({ route }) {
  const [items, setItems] = React.useState([]);
  // A component page has its own bar under the header (PageBar): a section counts as reached that much lower.
  const [barred, setBarred] = React.useState(false);
  // The section the address asked for, until it has been scrolled to once (a page loaded on demand draws late).
  const wanted = React.useRef('');

  React.useEffect(() => {
    // Watched from .dx-main, and the page found again at each scan: a page loaded on demand (the Changelog) is not
    // there yet when the route changes.
    const root = document.querySelector('.dx-main');
    if (!root) { setItems([]); return undefined; }
    let timer = 0;
    wanted.current = sectionOf(window.location.hash);
    const scan = () => {
      const main = root.querySelector('.dx-page');
      if (!main) { setItems((was) => (was.length ? [] : was)); return; }
      const used = new Set();
      const found = [...main.querySelectorAll('h2, h3')]
        // A release on the Changelog (.cl-release) is not listed: 65 of them would bury the months.
        // A drawing measured (.dx-measured, a Sheet's title in it) is a picture, not a section; so are the parts Spacing and
        // Sizes draws unseen to measure (.ss-source: an EmptyState's title, a Sheet's). Choose a Theme's example (.ct-stage) is
        // an account panel drawn on the page: its "Light Theme" heading belongs to it, not to the page. So are Account
        // Panel's (.ap-stage): Storage, Plus, Sign Out…; and Sign In's (.si-stage): its card's title.
        .filter((h) => headingLabel(h) && !h.closest('.dx-example, .dx-card-grid, .rv-logos, .nurvus.panel, .anchor, .cl-release, .dx-measured, .ss-source, .ct-stage, .ap-stage, .si-stage'))
        .map((h) => {
          const label = headingLabel(h);
          if (!h.id) { let id = `s-${slug(englishTitle(label))}`; /* a translated section keeps its English address */ while (used.has(id) || (document.getElementById(id) && document.getElementById(id) !== h)) id += '-x'; h.id = id; }
          used.add(h.id);
          return { href: `#${h.id}`, label, level: h.tagName === 'H3' ? 2 : 1 };
        });
      setItems((was) => (JSON.stringify(was) === JSON.stringify(found) ? was : found));
      setBarred(!!main.querySelector('.dx-pagebar'));
      if (wanted.current) {
        const to = document.getElementById(`s-${wanted.current}`);
        // Under the header (the Anchor's own offset), at once: a link opens where it points.
        if (to) { wanted.current = ''; to.style.scrollMarginTop = `${document.querySelector('.dx-pagebar') ? 88 + PAGE_BAR : 88}px`; to.scrollIntoView({ block: 'start' }); }
      }
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(scan, 120); };
    scan();
    // The same page asked for at another section (the search opens "Secondary" from Button itself): go to it.
    const onHash = () => { const next = sectionOf(window.location.hash); if (next) { wanted.current = next; scan(); } };
    window.addEventListener('hashchange', onHash);
    const watch = new MutationObserver(later);
    watch.observe(root, { childList: true, subtree: true });
    return () => { clearTimeout(timer); watch.disconnect(); window.removeEventListener('hashchange', onHash); };
  }, [route]);

  // A section picked: its name goes after the page in the address bar, so the bar holds a link to it.
  const onPick = (e) => {
    const a = e.target.closest ? e.target.closest('a[href^="#s-"]') : null;
    if (!a) return;
    const page = window.location.hash.replace(/^(#[^#]*).*$/, '$1');
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${page}#${a.getAttribute('href').slice(3)}`);
  };

  if (items.length < 2) return null;
  return (
    <aside className="dx-page-anchor" onClick={ onPick }>
      <Anchor id="dx-on-this-page" items={ items } offset={ barred ? 88 + PAGE_BAR : 88 } updateHash={ false } progress marker="dot" counts />
    </aside>
  );
}
