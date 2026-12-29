import React from 'react';
import { Button, SegmentedControl } from '@nurvus/ui';
import { codeLanguage } from '../examples/runRespawn';

/** True inside a page that has this bar: its examples leave the language switch to it. Elsewhere (the front page's Try It, a guide, an example opened alone) an example keeps its own. */
export const PageLanguage = React.createContext(false);

/** How tall the bar is: a section jumped to lands this much lower (styles.scss, PageAnchor). */
export const PAGE_BAR = 48;

/**
 * A component page's own bar. It sits above the page's title and stays under the header once the page scrolls: the
 * one choice of language for every example on the page (React, React Native, Respawn), and jumps to the page's main
 * sections. Once the title has scrolled away the bar says the page's name too.
 */
export default function PageBar({ name, native = true, respawn = true }) {
  const [language, setLanguage] = React.useState(codeLanguage.get);
  React.useEffect(() => codeLanguage.subscribe(() => setLanguage(codeLanguage.get())), []);
  const [stuck, setStuck] = React.useState(false);
  const [jumps, setJumps] = React.useState([]);
  const box = React.useRef(null);
  React.useEffect(() => {
    let frame = 0;
    const read = () => {
      const bar = box.current; const page = bar && bar.closest('.dx-page'); if (!page) return;
      const title = page.querySelector('.dx-page-title');
      setStuck(!!title && title.getBoundingClientRect().bottom < bar.getBoundingClientRect().top + 4);
      const found = [['Examples', page.querySelector('#s-examples')], ['Accessibility', page.querySelector('h2[id^="a11y-"]')], ['Props', page.querySelector('#s-props')]].filter((j) => j[1]).map((j) => [j[0], j[1].id]);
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
    <div className="dx-pagebar" ref={ box } data-stuck={ stuck || undefined }>
      <strong className="dx-pagebar-name" aria-hidden="true">{ name }</strong>
      { options.length > 1 && <SegmentedControl size="small" label={ `${name}: code in` } className="dx-example-language" value={ options.some((o) => o.value === language) ? language : 'react' } onChange={ codeLanguage.set } options={ options } /> }
      { jumps.length > 0 && (
        <nav className="dx-pagebar-jumps" aria-label={ `${name}: sections` }>
          { jumps.map(([label, id]) => <Button key={ id } type="ghost" size="small" onClick={ go(id) }>{ label }</Button>) }
        </nav>
      ) }
    </div>
  );
}
