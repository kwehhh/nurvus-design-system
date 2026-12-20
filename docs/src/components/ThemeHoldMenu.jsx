import React from 'react';
import { Menu, themes, setTheme, currentTheme } from '@nurvus/ui';
import './ThemeHoldMenu.scss';

// Every theme in a menu, from the header's Day / Night switch (ThemeSwitcher.jsx): hold it 1 s (Button's onHold), or
// press ↓ on it. John, 19 Dec 2026: "I want an easier way to access the theme switcher.. can we do a hold and press
// the theme switcher toggle for 1s and then it opens the theme switcher dropdown menu?"; the ring round the switch
// while held: "perfect!!". Light then Dark, each with its swatch; the one in use is checked. Picking applies it (not
// saved, as the rest of the site) and puts focus back on the switch; Esc does the same without picking; a click
// outside or Tab away closes it. The Themes page has the same choices (Patterns › Press and Hold: never the only way).
const swatch = (t) => (
  <span className="dx-hold-swatch" style={ { background: t.colors.bg, borderColor: t.colors['accent-fill'] } } aria-hidden="true">
    <span style={ { background: t.colors['accent-fill'] } } />
  </span>
);

export default function ThemeHoldMenu({ onClose, trigger }) {
  const box = React.useRef(null);
  const cur = currentTheme().id;
  const item = (t) => ({
    label: <span className="dx-hold-row">{ swatch(t) }{ t.name }</span>,
    checked: t.id === cur,
    onSelect: () => { setTheme(t.id, { persist: false }); onClose(true); },
  });
  const sections = [
    { title: 'Light', items: themes.filter((t) => t.mode === 'light').map(item) },
    { title: 'Dark', items: themes.filter((t) => t.mode === 'dark').map(item) },
  ];

  React.useEffect(() => {
    const el = box.current?.querySelector('[aria-checked="true"]') || box.current?.querySelector('[role^="menuitem"]');
    el?.focus();
    const down = (e) => { if (!box.current?.contains(e.target) && !trigger.current?.contains(e.target)) onClose(false); };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(true); } };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    document.documentElement.setAttribute('data-theme-menu', '');
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
      document.documentElement.removeAttribute('data-theme-menu');
    };
  }, []);

  return (
    <div
      ref={ box }
      className="dx-hold-menu"
      // Focus going to the switch itself is its click: the switch closes the menu then, so it does not flip as well.
      onBlur={ (e) => { if (box.current && !box.current.contains(e.relatedTarget) && !trigger.current?.contains(e.relatedTarget)) onClose(false); } }
    >
      <Menu kind="actions" id="dx-hold-menu" aria-label="Themes" sections={ sections } />
    </div>
  );
}
