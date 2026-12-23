import React from 'react';
import './ButtonGhost.scss';

// A little ghost beside "A ghost's tones" in Button's first example, saying "Boooo!": a wink at the type's name.
// The docs' own (examples/figures.js, HERO_EXTRAS): it is laid over the example by the page, so the example's code
// has none of it and nothing of it ships in @nurvus/ui.
//
// Drawn here, pixel by pixel: a round sheet ghost, 14 by 16, two small arms out, its hem swept to one side, two eyes and a round
// mouth. Each list is a row's runs of one kind: [x, y, width], one pixel tall.
const EDGE = [[4,0,6], [3,1,1], [10,1,1], [2,2,1], [11,2,1], [2,3,1], [11,3,1], [2,4,1], [11,4,1], [2,5,1], [11,5,1], [1,6,2], [11,6,2], [0,7,1], [13,7,1], [0,8,1], [13,8,1], [1,9,2], [11,9,2], [2,10,1], [11,10,1], [2,11,1], [11,11,1], [2,12,1], [12,12,1], [3,13,1], [13,13,1], [4,14,2], [11,14,2], [6,15,5]];
const SHEET = [[4,1,6], [3,2,8], [3,3,8], [3,4,2], [5,4,1], [6,4,2], [8,4,1], [9,4,2], [3,5,2], [5,5,1], [6,5,2], [8,5,1], [9,5,2], [3,6,8], [1,7,5], [6,7,2], [8,7,5], [1,8,5], [6,8,2], [8,8,5], [3,9,8], [3,10,8], [3,11,8], [3,12,9], [4,13,9], [6,14,5]];
const EYES = [[5,4,1], [8,4,1], [5,5,1], [8,5,1]];
const MOUTH = [[6,7,2], [6,8,2]];
const COLS = 14;
const ROWS = 16;
// One drawn pixel is 2px: a 28 by 32 ghost, a little taller than the caption it floats beside.
const PX = 2;
const WORDS = 'A ghost\u2019s tones';

const Pixels = ({ runs, className }) => runs.map(([x, y, w]) => <rect key={ `${x}-${y}` } className={ className } x={ x } y={ y } width={ w } height="1" />);

/**
 * The ghost and its word, placed at the end of the example's "A ghost's tones" caption, wherever the example draws
 * it: in React or in Respawn, at any width, after an edit. Where the caption is not on the page (the React Native
 * tab's "not yet", or an edit that took it out) there is no ghost. The drawing is hidden from a screen reader;
 * "Boooo!" is real text.
 */
export default function ButtonGhost() {
  const box = React.useRef(null);
  const [at, setAt] = React.useState(null);
  React.useEffect(() => {
    const hero = box.current.closest('.dx-hero');
    const preview = hero && hero.querySelector('.dx-example-preview');
    if (!preview) return undefined;
    let frame = 0;
    const place = () => {
      // The caption's own words, measured: its box is as wide as its column.
      const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT);
      let words = null;
      while (walker.nextNode()) {
        const text = walker.currentNode.nodeValue.replace(/'/g, '\u2019').trim();
        if (text === WORDS && walker.currentNode.parentElement.closest('.dx-example-preview')) { words = walker.currentNode; break; }
      }
      if (!words) { setAt(null); return; }
      const range = document.createRange();
      range.selectNodeContents(words);
      const r = range.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      const next = { left: Math.round(r.right - h.left) + 8, top: Math.round(r.top + r.height / 2 - h.top) };
      setAt((was) => (was && was.left === next.left && was.top === next.top ? was : next));
    };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(place); };
    place();
    const resize = new ResizeObserver(soon);
    resize.observe(hero);
    // The example is drawn again when its code is edited or its language changes.
    const change = new MutationObserver(soon);
    change.observe(hero.querySelector('.dx-example') || hero, { childList: true, subtree: true });
    preview.addEventListener('scroll', soon, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); change.disconnect(); preview.removeEventListener('scroll', soon); };
  }, []);
  return (
    <span className="dx-ghost" ref={ box } hidden={ !at } style={ at ? { left: at.left, top: at.top } : undefined }>
      <svg className="dx-ghost-art" viewBox={ `0 0 ${COLS} ${ROWS}` } width={ COLS * PX } height={ ROWS * PX } shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        <Pixels runs={ SHEET } className="dx-ghost-sheet" />
        <Pixels runs={ EDGE } className="dx-ghost-edge" />
        <Pixels runs={ MOUTH } className="dx-ghost-mouth" />
        <g className="dx-ghost-look"><g className="dx-ghost-blink"><Pixels runs={ EYES } className="dx-ghost-eye" /></g></g>
      </svg>
      <span className="dx-ghost-word">Boooo!</span>
    </span>
  );
}
