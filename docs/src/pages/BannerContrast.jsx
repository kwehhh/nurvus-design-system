import React from 'react';
import { Button, Callout, Icon, Panel, TextField, currentTheme } from '@nurvus/ui';
import { calloutBox, contrast, oklchOf } from '../../../tools/contrast.mjs';
import { normalizeHex } from '../lib/themeGen';
import { useCopy } from '../lib/fileActions';
import './BannerContrast.scss';

const TONES = [
  { tone: 'danger', name: 'Danger', says: 'The card was declined.' },
  { tone: 'success', name: 'Success', says: 'Your changes are saved.' },
  { tone: 'info', name: 'Info', says: 'A new version is ready.' },
  { tone: 'warning', name: 'Warning', says: 'The trial ends in 3 days.' },
];
const PARTS = [
  { part: 'fill', name: 'Fill', token: (tone) => `--nv-${tone}-wash` },
  { part: 'edge', name: 'Outline', token: (tone) => `--nv-${tone}-edge` },
  { part: 'icon', name: 'Icon', token: (tone) => `--nv-${tone}` },
];
// The bars' full lengths: a fill's color (OKLCH chroma) to 0.07, past what a screen can show at this lightness for
// most hues; a contrast ratio to 7:1 for a 3:1 check, to 14:1 for the 4.5:1 one.
const CHROMA_FULL = 0.07;

/** The four banners' colors as the theme gives them: { danger: { fill, edge, icon }, ... }. */
function fromTheme(theme) {
  const out = {};
  TONES.forEach(({ tone }) => {
    const box = calloutBox(theme.colors, tone);
    out[tone] = { fill: box.wash, edge: box.edge, icon: theme.colors[tone] };
  });
  return out;
}

/** The docs' theme, followed as the switcher changes it. */
function useDocsTheme() {
  const [theme, setTheme] = React.useState(() => currentTheme());
  React.useEffect(() => {
    const root = document.documentElement;
    const watch = new MutationObserver(() => setTheme(currentTheme()));
    watch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => watch.disconnect();
  }, []);
  return theme;
}

/** A color picker and a hex field for one color. A value the field cannot read is marked and not applied. */
function ColorField({ label, value, onChange }) {
  const [draft, setDraft] = React.useState(value);
  const editing = React.useRef(false);
  // A value from outside (a reset, another theme) replaces what is being typed; the field's own change does not.
  React.useEffect(() => { setDraft((d) => (editing.current && normalizeHex(d) === value ? d : value)); }, [value]);
  const valid = normalizeHex(draft) !== null;
  return (
    <div className="bc-color">
      <input type="color" className="bc-swatch" value={ value.toLowerCase() } onChange={ (event) => onChange(event.target.value.toUpperCase()) } aria-label={ `${label}: pick a color` } />
      <TextField
        label={ label }
        size="small"
        value={ draft }
        spellCheck={ false }
        autoComplete="off"
        error={ valid ? undefined : 'Use a hex color, like #FFF0C2.' }
        onFocus={ () => { editing.current = true; } }
        onBlur={ () => { editing.current = false; setDraft(value); } }
        onChange={ (event) => {
          setDraft(event.target.value);
          const next = normalizeHex(event.target.value);
          if (next) onChange(next);
        } }
      />
    </div>
  );
}

/** Pass or Fail, in words and a mark, not by color alone. */
function Verdict({ pass }) {
  return (
    <span className="bc-verdict" data-pass={ pass }>
      <Icon name={ pass ? 'check' : 'close' } aria-hidden="true" />
      { pass ? 'Pass' : 'Fail' }
    </span>
  );
}

/** One measured row: its name, a bar, the number, and a verdict where there is a least value to meet. */
function Bar({ id, label, value, full, min, color, digits = 2, unit = ':1' }) {
  const share = Math.min(1, value / full);
  const text = `${value.toFixed(digits)}${unit}`;
  return (
    <div className="bc-row" data-bar={ id }>
      <span className="bc-row-name">{ label }</span>
      <span
        className="bc-bar"
        role="meter"
        aria-label={ label }
        aria-valuemin={ 0 }
        aria-valuemax={ full }
        aria-valuenow={ Number(value.toFixed(3)) }
        aria-valuetext={ min ? `${text}, needs ${min}:1, ${value >= min ? 'passes' : 'fails'}` : text }
      >
        <span className="bc-bar-fill" style={ { width: `${share * 100}%`, background: color } } />
        { min && <span className="bc-bar-tick" style={ { left: `${(min / full) * 100}%` } } /> }
      </span>
      <span className="bc-row-value">{ text }</span>
      { min ? <Verdict pass={ value >= min } /> : <span className="bc-verdict" /> }
    </div>
  );
}

function Banner({ tone, name, says, colors, theme, changed, onChange, onReset }) {
  const { fill, edge, icon } = colors;
  const vars = { [`--nv-${tone}-wash`]: fill, [`--nv-${tone}-edge`]: edge, [`--nv-${tone}`]: icon };
  const page = theme.colors.bg;
  const card = theme.colors.surface;
  return (
    <Panel className="bc-banner" padding="small" data-tone={ tone }>
      <div className="bc-banner-head">
        <h3 className="bc-h3">{ name }</h3>
        <Button type="ghost" size="small" disabled={ !changed } onClick={ onReset } className="bc-reset">Reset<span className="bc-sr"> { name }</span></Button>
      </div>
      <div className="bc-sample" style={ vars }>
        <Callout tone={ tone }>{ says }</Callout>
      </div>
      <div className="bc-rows">
        <Bar id="chroma" label="Color in the fill" value={ oklchOf(fill).C } full={ CHROMA_FULL } color={ edge } digits={ 3 } unit="" />
        <Bar id="edge-card" label="Outline on a card" value={ contrast(edge, card) } full={ 7 } min={ 3 } color={ edge } />
        <Bar id="edge-page" label="Outline on the page" value={ contrast(edge, page) } full={ 7 } min={ 3 } color={ edge } />
        <Bar id="words" label="Words on the fill" value={ contrast(theme.colors.text, fill) } full={ 14 } min={ 4.5 } color="var(--nv-text)" />
        <Bar id="icon" label="Icon on the fill" value={ contrast(icon, fill) } full={ 7 } min={ 3 } color={ icon } />
      </div>
      <div className="bc-fields">
        { PARTS.map(({ part, name: partName }) => (
          <ColorField key={ part } label={ `${name} ${partName.toLowerCase()}` } value={ colors[part] } onChange={ (hex) => onChange(part, hex) } />
        )) }
      </div>
    </Panel>
  );
}

/** The four Callout tones with their measured contrast, and fields to try other colors against the same checks. */
export default function BannerContrast() {
  const theme = useDocsTheme();
  const start = React.useMemo(() => fromTheme(theme), [theme]);
  // Held in memory only, and dropped when the theme changes: the page always starts from the theme.
  const [edits, setEdits] = React.useState({});
  React.useEffect(() => { setEdits({}); }, [theme]);
  const [copyLabel, copy] = useCopy('Copy Values');

  const colorsOf = (tone) => ({ ...start[tone], ...(edits[tone] || {}) });
  const change = (tone, part, hex) => setEdits((e) => ({ ...e, [tone]: { ...(e[tone] || {}), [part]: hex } }));
  const reset = (tone) => setEdits((e) => { const next = { ...e }; delete next[tone]; return next; });
  const anyChanged = Object.keys(edits).length > 0;

  const css = [
    `/* Banner colors, from ${theme.name}${anyChanged ? ', changed by hand' : ''}. */`,
    `[data-theme="${theme.id}"] {`,
    ...TONES.flatMap(({ tone }) => PARTS.map(({ part, token }) => `  ${token(tone)}: ${colorsOf(tone)[part]};`)),
    '}',
    '',
  ].join('\n');

  return (
    <div className="dx-page bc">
      <h1 className="dx-page-title">Banner Contrast</h1>
      <p className="dx-lede">
        The four Callout tones in the theme you have chosen, with what each is held to. Change a fill, an outline or
        an icon color and the banner and its numbers follow as you type.
      </p>

      <Panel className="bc-key" padding="small">
        <ul>
          <li><strong>Color in the fill:</strong> how much color the background holds (its chroma in OKLCH). A short bar is nearly grey; a long bar is clearly tinted. There is no least value: it is here to compare the four.</li>
          <li><strong>Outline:</strong> how well the edge shows on a card and on the page. The tick is 3:1, the least a shape needs to be seen (WCAG 1.4.11).</li>
          <li><strong>Words and icon on the fill:</strong> the words need 4.5:1 (WCAG 1.4.3), the icon 3:1.</li>
        </ul>
      </Panel>

      <div className="bc-actions">
        <Button type="primary" size="small" className="bc-copy" onClick={ () => copy(css) }>{ copyLabel }</Button>
        <Button type="secondary" size="small" className="bc-reset-all" disabled={ !anyChanged } onClick={ () => setEdits({}) }>Reset All</Button>
        <span className="bc-status" role="status">{ anyChanged ? 'Changed by hand. Nothing is saved: a reload or a new theme starts again.' : `Showing ${theme.name} as it ships.` }</span>
      </div>

      <div className="bc-grid">
        { TONES.map((t) => (
          <Banner
            key={ t.tone }
            { ...t }
            theme={ theme }
            colors={ colorsOf(t.tone) }
            changed={ !!edits[t.tone] }
            onChange={ (part, hex) => change(t.tone, part, hex) }
            onReset={ () => reset(t.tone) }
          />
        )) }
      </div>

      <section className="bc-section">
        <h2 className="bc-h2">The Values</h2>
        <p>
          Copy Values gives these lines. The fill and the outline belong to the banner alone. The icon color is the
          theme's own tone, which tags, toasts and buttons use too: change it in the theme, not for one banner.
        </p>
        <pre className="bc-css" tabIndex={ 0 } aria-label="The banner colors as CSS variables">{ css }</pre>
      </section>
    </div>
  );
}
