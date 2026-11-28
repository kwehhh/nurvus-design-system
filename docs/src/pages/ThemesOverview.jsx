import React from 'react';
import { ThemeCollection, ThemeGrid } from '../themes/ThemeCollection';
import { href } from '../router';
import { ThemePicker } from '../components/ThemeSwitcher';

/** Themes: the collection card and every theme as a card. How to apply one has its own page. */
export default function ThemesOverview() {
  return (
    <div className="dx-page dx-themes">
      <h1 className="dx-page-title">Themes</h1>
      { /* Round 11: the full theme menu lives here; the header has a Day / Night switch. */ }
      <div className="dx-theme-pick">
        <span className="dx-theme-pick-label" aria-hidden="true">Theme for this site</span>
        <ThemePicker />
      </div>
      <ThemeCollection />
      <h2 className="dx-section-title">All themes</h2>
      <p className="dx-lede">
        Each theme is a complete palette of its own: the same 27 role tokens, every one with a value.
        Pick a card to see the theme in use, or switch the whole site with <strong>Theme for this site</strong> above (the switch at the top right goes between Apollo White and Tokyo Neon).
        To use them in your app, see <a href={ href('Themes', 'Applying a theme') }>Applying a theme</a>.
      </p>
      <ThemeGrid />
    </div>
  );
}
