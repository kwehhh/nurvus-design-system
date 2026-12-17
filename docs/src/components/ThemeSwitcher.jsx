import React from 'react';
import { Icon, Select, Tooltip, themes, setTheme, currentTheme } from '@nurvus/ui';

// Round 11 (the user: "remove the select menu.. and just use a TOGGLE"): the
// header has a Day / Night switch, Apollo White ↔ Tokyo Neon; the Themes page
// keeps the full menu (ThemePicker below), and every theme page has its own
// "Use … for the whole site" button.
export const DAY = 'apollo-white';
export const NIGHT = 'tokyo-neon';

const byId = (id) => themes.find((t) => t.id === id) || themes[0];

/** The theme on <html>, kept in step however it changes (this switch, a theme page, code). */
function useSiteTheme() {
  const [theme, set] = React.useState(() => currentTheme());
  React.useEffect(() => {
    const root = document.documentElement;
    const sync = () => set(currentTheme(root));
    const watch = new MutationObserver(sync);
    watch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    sync();
    return () => watch.disconnect();
  }, []);
  return theme;
}

/**
 * The header's Day / Night switch. Off (day): Apollo White, the sun; on
 * (night): Tokyo Neon, the moon. From any other theme it goes to the other
 * side: a dark theme to Apollo White, a light one to Tokyo Neon. Screen
 * readers hear "Dark mode, switch, off"; the tooltip says where it goes.
 * It also keeps data-mode="light|dark" on <html> (the site styles the two
 * kinds apart). Nothing is saved: every visit starts on the device's Light /
 * Dark setting, and follows it until the visitor picks (index.html).
 */
export default function ThemeToggle() {
  React.useEffect(() => {
    const root = document.documentElement;
    const mode = () => root.setAttribute('data-mode', currentTheme(root).mode === 'light' ? 'light' : 'dark');
    mode();
    const watch = new MutationObserver(mode);
    watch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);
  const theme = useSiteTheme();
  const night = theme.mode === 'dark';
  const next = byId(night ? DAY : NIGHT);
  return (
    <Tooltip id="dx-theme-tip" content={ `${night ? 'Day' : 'Night'}: ${next.name}` } align="end">
      <button
        type="button"
        className="dx-theme-toggle"
        role="switch"
        aria-checked={ night }
        aria-label="Dark mode"
        onClick={ () => setTheme(next.id, { persist: false }) }
      >
        <Icon name="sun" className="dx-theme-sun" />
        <Icon name="moon" className="dx-theme-moon" />
      </button>
    </Tooltip>
  );
}

/** A theme's mark: its background, edged and dotted with its accent fill. */
function ThemeSwatch({ theme }) {
  return (
    <span
      className="nv-theme-swatch"
      style={ { background: theme.colors.bg, borderColor: theme.colors['accent-fill'] } }
      aria-hidden="true"
    >
      <span style={ { background: theme.colors['accent-fill'] } } />
    </span>
  );
}

// Light themes first, then dark: Select lists each group under its heading.
const OPTIONS = themes.map((t) => ({ value: t.id, label: t.name, description: t.keywords, group: t.mode === 'light' ? 'Light' : 'Dark' }));

/**
 * Every theme, to pick one for the whole site (the Themes page): @nurvus/ui's
 * own Select, each theme with its swatch, name and keywords.
 */
export function ThemePicker() {
  const theme = useSiteTheme();
  return (
    <Select
      id="nv-theme-select"
      className="nv-theme-select"
      label="Theme for this site"
      value={ theme.id }
      options={ OPTIONS }
      onChange={ (next) => setTheme(next, { persist: false }) }
      renderValue={ (option) => (option ? <><ThemeSwatch theme={ byId(option.value) } /><span>{ option.label }</span></> : null) }
      renderOption={ (option) => (
        <>
          <ThemeSwatch theme={ byId(option.value) } />
          <span className="select-option-text">
            <span className="select-option-label">{ option.label }</span>
            <span className="select-option-description">{ option.description }</span>
          </span>
        </>
      ) }
    />
  );
}
