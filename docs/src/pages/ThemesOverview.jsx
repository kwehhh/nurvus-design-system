import React from 'react';
import { ThemeCollection, ThemeGrid } from '../themes/ThemeCollection';
import { href } from '../router';
import { ThemePicker } from '../components/ThemeSwitcher';
import { themes, themeLook } from '@nurvus/ui';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';

// The parts of a look (src/themes/look.json), in the order the page lists them, with their names here.
const LOOK_PARTS = [['fonts', 'Fonts'], ['corners', 'Corners'], ['bevel', 'Bevel'], ['titleBar', 'Title Bars']];

/** Themes: the collection card and every theme as a card. How to apply one has its own page. */
export default function ThemesOverview() {
  return (
    <div className="dx-page dx-themes">
      <h1 className="dx-page-title">{ t('Themes') }</h1>
      { /* The full theme menu lives here; the header has a Day / Night switch. */ }
      <div className="dx-theme-pick">
        <span className="dx-theme-pick-label" aria-hidden="true">{ t('Theme for this site') }</span>
        <ThemePicker />
      </div>
      <ThemeCollection />
      <h2 className="dx-section-title"><T>All Themes</T></h2>
      <p className="dx-lede"><T>
        Each theme is a complete palette of its own: the same 41 role tokens, every one with a value.
        Pick a card to see the theme in use, or switch the whole site with <strong>Theme for this site</strong> above (the switch at the top right goes between Apollo White and Tokyo Neon).
        To use them in your app, see <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a>.
      </T></p>
      <ThemeGrid />
      <h2 className="dx-section-title" id="more-than-color"><T>More Than Color</T></h2>
      <p className="dx-lede"><T>
        A theme can also set a little of its look: its fonts, its corners, raised and pressed edges, and title bars on panels
        and dialogs. Every part is optional, and a theme that leaves one out looks as NURVUS always has. Each part is design
        data in the theme&apos;s file, so the web&apos;s CSS and the React Native parts draw the same thing.
      </T></p>
      <ul className="dx-look-parts">
        { LOOK_PARTS.map(([key, name]) => {
          const using = themes.filter((t) => t.look && t.look[key] !== undefined).map((t) => t.name);
          return (
            <li key={ key }>
              <strong>{ tx(`${name}.`) }</strong> { tx(themeLook[key].use) }{ ' ' }
              <span className="dx-look-who">{ tx(using.length ? `Set by ${using.join(', ')}.` : 'No theme sets it yet.') }</span>
            </li>
          );
        }) }
      </ul>
    </div>
  );
}
