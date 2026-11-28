import React from 'react';
import { Button, Kbd, NavToggle, Tag, modKey } from '@nurvus/ui';
import { useNavButton, setNavButton } from '../components/navButton';
import { HOME_HEROES, useHomeHero, setHomeHero } from '../components/homeHero';
import LogoVariant from '../components/LogoVariant';
import { Wordmark } from '../components/Logo';
import './Guides.scss';
import './Review.scss';

// Choices to review (rounds 8-9, 2026-11-28): Foundations > Review, #/Review.

const LOGOS = [
  { id: 'today', name: 'Today', about: 'The logo as drawn. On white, the top-right arc starts almost white (1.05:1) and the mint ends are under 2:1; on dark, the two navy pieces vanish; at 28px three pieces are specks.', light: {}, dark: {} },
  { id: 'deep', name: 'Deeper colors', about: 'Same shapes. Every gradient end is at least 3:1 against the background: darker on white, the navy pieces lifted on dark. Hue kept.', light: { tone: 'light' }, dark: { tone: 'dark' } },
  { id: 'small', name: 'Small-size cut', about: 'Same colors. The three specks left out, and every piece a little bolder (a thin outline in its own color), as icon sets do for small sizes.', light: { simple: true, weight: 20 }, dark: { simple: true, weight: 20 } },
  { id: 'both', name: 'Deeper + small-size cut', about: 'Both: the colors hold up on white and on dark, and the shape reads at 16 to 32 pixels. Big sizes keep the full drawing.', light: { tone: 'light', simple: true, weight: 20 }, dark: { tone: 'dark', simple: true, weight: 20 }, pick: true },
  { id: 'inner', name: 'Thicker inside', about: 'Deeper colors and the small-size cut, with the inner ring much bolder than the outer: the ring reads as one solid band at 16 to 28 pixels.', light: { tone: 'light', simple: true, weight: 16, innerWeight: 44 }, dark: { tone: 'dark', simple: true, weight: 16, innerWeight: 44 } },
  { id: 'inner-today', name: 'Thicker inside, today\'s colors', about: 'Only the inner ring bolder; the colors and every piece as drawn.', light: { innerWeight: 40 }, dark: { innerWeight: 40 } },
  { id: 'tile', name: 'On a tile', about: 'The logo exactly as drawn, on a dark navy rounded square (like an app icon or the favicon). Same look on every background.', light: { tile: true }, dark: { tile: true } },
  { id: 'mono', name: 'One gradient', about: 'At small sizes, one blue-to-violet gradient over the whole mark instead of 18: calm and crisp, like a monogram.', light: { tone: 'mono', simple: true, weight: 16 }, dark: { tone: 'mono', simple: true, weight: 16 } },
];

const SIZES = [16, 28, 48];

const BUTTONS = [
  { id: 'hamburger', name: 'Hamburger: Slide, asymmetric lines', about: 'Three bars of different lengths that line up when pointed at; open, they slide into a cross. The header\'s button now, and always on phones.', props: { morph: 'slide', lines: 'asymmetric' } },
  { id: 'sidebar', name: 'Sidebar icon', about: 'A window with a side pane that fills while the sidebar shows; closed, it shrinks away and the divider slides left (VS Code, shadcn/ui, Keyframery).', props: { variant: 'sidebar' } },
];

/** One header button to try: live (click it), and "Use in the header" makes the real one this. */
function ButtonChoice({ choice, inUse }) {
  const [open, setOpen] = React.useState(true);
  return (
    <figure className="rv-card">
      <div className="rv-stage"><NavToggle open={ open } label={ `sidebar (${choice.id})` } onClick={ () => setOpen(!open) } { ...choice.props } /></div>
      <figcaption>
        <strong>{ choice.name }</strong>{ inUse && <Tag tone="accent">In the header</Tag> }
        <span>{ choice.about }</span>
        <span><Button size="small" type={ inUse ? 'secondary' : 'primary' } aria-pressed={ inUse } onClick={ () => setNavButton(choice.id) }>{ inUse ? 'In use' : 'Use in the header' }</Button></span>
      </figcaption>
    </figure>
  );
}

/** Things to choose between, drawn live: the menu button's shapes and the logo at small sizes. */
export default function Review() {
  const inUse = useNavButton();
  const hero = useHomeHero();
  return (
    <div className="dx-page gd rv">
      <h1 className="dx-page-title">Review</h1>
      <p className="dx-lede">Choices to make, live. This page is only on the local dev server: the live site never shows it, or the choices saved here.</p>

      <h2 className="gd-h2">The front page (round 11, take 2)</h2>
      <p className="gd-p">
        A huge animated mark first, then the name, &ldquo;Every pixel has a pulse.&rdquo;, one command to install and two
        buttons; Hello world on the right; the search stays in the header, which goes see-through over the page until it
        scrolls. <strong>Show on the front page</strong> switches the real one (remembered in this browser).
      </p>
      <div className="rv-heroes">
        { HOME_HEROES.map((h) => (
          <div key={ h.id } className="rv-hero">
            <strong>{ h.name }</strong>
            <span>{ h.what }</span>
            <span className="rv-hero-actions">
              <Button size="small" type={ hero === h.id ? 'secondary' : 'primary' } aria-pressed={ hero === h.id } onClick={ () => setHomeHero(h.id) }>{ hero === h.id ? 'Showing' : 'Show on the front page' }</Button>
              { hero === h.id && <a href="#/">Open the front page</a> }
            </span>
          </div>
        )) }
      </div>

      <h2 className="gd-h2">The header button (desktop)</h2>
      <p className="gd-p">
        Try both: click each to open and close it, and <strong>Use in the header</strong> to switch the real one (it
        is remembered). Phones always get the hamburger. <Kbd keys={ [modKey(), 'B'] } /> shows and hides the sidebar
        with either. Every hamburger morph is on <a href="#/Components/NavToggle">NavToggle</a>.
      </p>
      <div className="rv-buttons">
        { BUTTONS.map((choice) => <ButtonChoice key={ choice.id } choice={ choice } inUse={ inUse === choice.id } />) }
      </div>

      <h2 className="gd-h2">The logo at small sizes</h2>
      <p className="gd-p">Each row at 16, 28 (the header) and 48 pixels, on white and on the dark navy, then in this site&apos;s header in the current theme.</p>
      <div className="rv-logos" role="table" aria-label="Logo options">
        <div className="rv-row rv-head" role="row">
          <span role="columnheader">Option</span>
          <span role="columnheader">On white</span>
          <span role="columnheader">On dark</span>
          <span role="columnheader">In the header</span>
        </div>
        { LOGOS.map((v) => (
          <div key={ v.id } className="rv-row" role="row" data-pick={ v.pick || undefined }>
            <span className="rv-name" role="cell"><strong>{ v.name }</strong>{ v.pick && <Tag tone="success">My pick</Tag> }<span>{ v.about }</span></span>
            <span className="rv-swatch rv-white" role="cell">{ SIZES.map((s) => <LogoVariant key={ s } id={ `rv-${v.id}-w${s}` } size={ s } { ...v.light } />) }</span>
            <span className="rv-swatch rv-dark" role="cell">{ SIZES.map((s) => <LogoVariant key={ s } id={ `rv-${v.id}-d${s}` } size={ s } { ...v.dark } />) }</span>
            <span className="rv-swatch rv-header" role="cell">
              <span className="rv-lockup"><LogoVariant id={ `rv-${v.id}-h` } size={ 28 } { ...v.light } /><Wordmark /></span>
            </span>
          </div>
        )) }
      </div>
      <p className="gd-note">
        The header column uses the on-white settings; on a dark theme the site would switch to the on-dark ones. Logos are
        exempt from WCAG contrast, so 3:1 here is a readability target, not a rule.
      </p>
    </div>
  );
}
