import React from 'react';
import ReactDOM from 'react-dom';
// Fonts are self-hosted (bundled from @fontsource, served from this site):
// no request ever goes to Google. Inter for text, as one variable font (every
// weight from 100 to 900 in one file, so weight can animate), JetBrains Mono for code.
import '@fontsource-variable/inter/wght.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
// Desktop 95's pixel letters (its look's font: @nurvus/ui/fonts.css has it too), downloaded only when that theme is on.
import '@fontsource-variable/pixelify-sans/wght.css';
// The docs offer every theme, so they load all of them (an app loads only the ones it offers).
import '@nurvus/ui/themes/all.css';
import { THEME_STORAGE_KEY, THEME_CHANGE_EVENT } from '@nurvus/ui';
import App from './App';
import { keepScroll } from './scrollKeep';
import { keepFresh } from './fresh';
import { countReading } from './reading';
import './styles.scss';

// No memory between visits (index.html lists what used to be saved). The site's
// own theme controls pass persist: false; this also catches a live example that
// calls setTheme() with the package's default (which saves).
document.addEventListener(THEME_CHANGE_EVENT, () => {
  try { window.localStorage.removeItem(THEME_STORAGE_KEY); } catch (e) { /* storage blocked */ }
});

keepScroll();
keepFresh();
countReading();
ReactDOM.render(<App />, document.getElementById('root'));
