import React from 'react';
import { t } from '../i18n';
import { Button, SegmentedControl } from '@nurvus/ui';
import { codeLanguage } from '../examples/runRespawn';

/** True inside a page that has this bar: its examples leave the language switch to it. Elsewhere (the front page's Try It, a guide, an example opened alone) an example keeps its own. */
export const PageLanguage = React.createContext(false);

/** How tall the bar is: a section jumped to lands this much lower (styles.scss, PageAnchor). */
export const PAGE_BAR = 48;

/**
 * A component page's own bar: the one choice of language for every example on the page (React, React Native,
 * Respawn), and jumps to the page's main sections. It sits above the page's title and scrolls away with it; once the
 * title is gone it comes back fixed under the header, with the page's name.
 */
export default function PageBar({ name, native = true, respawn = true }) {
  const [language, setLanguage] = React.useState(codeLanguage.get);
  React.useEffect(() => codeLanguage.subscribe(() => setLanguage(codeLanguage.get())), []);
  const [stuck, setStuck] = React.useState(false);
  // Going: it stays fixed for the moment it takes to fade and lift away, then goes back to its place above the title.
  const [going, setGoing] = React.useState(false);
  const was = React.useRef(false);
  React.useEffect(() => {
    if (was.current && !stuck) { setGoing(true); const t = setTimeout(() => setGoing(false), 180); was.current = stuck; return () => clearTimeout(t); }
    was.current = stuck; setGoing(false); return undefined;
  }, [stuck]);
  const [jumps, setJumps] = React.useState([]);
  const box = React.useRef(null);
  React.useEffect(() => {
    let frame = 0;
    const read = () => {
      const bar = box.current; const page = bar && bar.closest('.dx-page'); if (!page) return;
      const title = page.querySelector('.dx-page-title');
      // Stuck only once the whole title is under the header: until then the bar scrolls away with the page, so it
      // never sits over the title.
      setStuck(!!title && title.getBoundingClientRect().bottom <= (parseFloat(getComputedStyle(bar).getPropertyValue('--dx-header-h')) || 56));
      const found = [['Accessibility', page.querySelector('h2[id^="a11y-"]')], ['Props', page.querySelector('#s-props')], ['Examples', page.querySelector('#s-examples')]].filter((j) => j[1]).map((j) => [j[0], j[1].id]);
      setJumps((was) => (JSON.stringify(was) === JSON.stringify(found) ? was : found));
    };
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(read); };
    read();
    const slow = setInterval(read, 600); // the page's sections are given their ids a moment after it draws
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    return () => { cancelAnimationFrame(frame); clearInterval(slow); window.removeEventListener('scroll', later); window.removeEventListener('resize', later); };
  }, [name]);
  const still = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (id) => () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); };
  const options = [{ value: 'react', label: 'React' }, ...(native ? [{ value: 'native', label: 'React Native' }] : []), ...(respawn ? [{ value: 'respawn', label: 'Respawn' }] : [])];
  return (
    <div className="dx-pagebar" ref={ box } data-stuck={ stuck || going || undefined } data-going={ (going && !stuck) || undefined }>
      <strong className="dx-pagebar-name" aria-hidden="true">{ name }</strong>
      { options.length > 1 && <SegmentedControl size="small" label={ `${name}: code in` } className="dx-example-language" value={ options.some((o) => o.value === language) ? language : 'react' } onChange={ codeLanguage.set } options={ options } /> }
      { jumps.length > 0 && (
        <nav className="dx-pagebar-jumps" aria-label={ `${name}: sections` }>
          { jumps.map(([label, id]) => <Button key={ id } type="ghost" size="small" onClick={ go(id) }>{ t(label) }</Button>) }
        </nav>
      ) }
    </div>
  );
}
