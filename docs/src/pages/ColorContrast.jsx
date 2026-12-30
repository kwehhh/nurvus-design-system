import React from 'react';
import { Badge, Button, Callout, Checkbox, Divider, Icon, Link, Panel, SegmentedControl, Slider, Text, TextField, currentTheme } from '@nurvus/ui';
import { PRESS_MIX, calloutBox, contrast, mixHex, opposite, oklchOf } from '../../../tools/contrast.mjs';
import { normalizeHex } from '../lib/themeGen';
import { useCopy } from '../lib/fileActions';
import { t } from '../i18n';
import T, { tx } from '../i18n/T';
import './ColorContrast.scss';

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
// most hues. The banners' contrast bars run to 7:1 for a 3:1 check and 14:1 for the 4.5:1 one; the tester's all run
// to 14:1, so one color's bar is the same length in every row and only the tick moves.
const CHROMA_FULL = 0.07;

// A line with a measured part in it, in the language in use: the words are one passage ("{color} on {ground}"), the
// color, number or name is put in after, so the passage is the same whatever is measured.
const fill = (text, values) => Object.keys(values).reduce((out, k) => out.replace(`{${k}}`, values[k]), tx(text));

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
      <input type="color" className="bc-swatch" value={ value.toLowerCase() } onChange={ (event) => onChange(event.target.value.toUpperCase()) } aria-label={ fill('{label}: pick a color', { label }) } />
      <TextField
        label={ label }
        size="small"
        value={ draft }
        spellCheck={ false }
        autoComplete="off"
        error={ valid ? undefined : tx('Use a hex color, like #FFF0C2.') }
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
      { tx(pass ? 'Pass' : 'Fail') }
    </span>
  );
}

/**
 * One measured row: its name and rule, a bar, the number, and a verdict where there is a least value to meet. `aaa`
 * adds a second, fainter tick: the stricter level, shown and not required.
 */
function Bar({ id, label, rule, value, full, min, aaa, color, digits = 2, unit = ':1' }) {
  const share = Math.min(1, value / full);
  const text = `${value.toFixed(digits)}${unit}`;
  const spoken = [text, min && fill(value >= min ? 'needs {min}:1, passes' : 'needs {min}:1, fails', { min }), aaa && fill(value >= aaa ? 'AAA {aaa}:1 met' : 'AAA {aaa}:1 not met', { aaa })].filter(Boolean).join(', ');
  return (
    <div className="bc-row" data-bar={ id }>
      <span className="bc-row-name">
        { label }
        { rule && <span className="bc-row-rule">{ rule }</span> }
      </span>
      <span
        className="bc-bar"
        role="meter"
        aria-label={ label }
        aria-valuemin={ 0 }
        aria-valuemax={ full }
        aria-valuenow={ Number(value.toFixed(3)) }
        aria-valuetext={ spoken }
      >
        <span className="bc-bar-fill" style={ { width: `${share * 100}%`, background: color } } />
        { min && <span className="bc-bar-tick" style={ { left: `${(min / full) * 100}%` } } /> }
        { aaa && <span className="bc-bar-tick" data-level="aaa" style={ { left: `${(aaa / full) * 100}%` } } /> }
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
        <Button type="ghost" size="small" disabled={ !changed } onClick={ onReset } className="bc-reset">{ tx('Reset') }<span className="bc-sr"> { name }</span></Button>
      </div>
      <div className="bc-sample" style={ vars }>
        <Callout tone={ tone }>{ says }</Callout>
      </div>
      <div className="bc-rows">
        <Bar id="chroma" label={ tx('Color in the fill') } value={ oklchOf(fill).C } full={ CHROMA_FULL } color={ edge } digits={ 3 } unit="" />
        <Bar id="edge-card" label={ tx('Outline on a card') } value={ contrast(edge, card) } full={ 7 } min={ 3 } color={ edge } />
        <Bar id="edge-page" label={ tx('Outline on the page') } value={ contrast(edge, page) } full={ 7 } min={ 3 } color={ edge } />
        <Bar id="words" label={ tx('Words on the fill') } value={ contrast(theme.colors.text, fill) } full={ 14 } min={ 4.5 } color="var(--nv-text)" />
        <Bar id="icon" label={ tx('Icon on the fill') } value={ contrast(icon, fill) } full={ 7 } min={ 3 } color={ icon } />
      </div>
      <div className="bc-fields">
        { PARTS.map(({ part, name: partName }) => (
          <ColorField key={ part } label={ `${name} ${tx(partName).toLowerCase()}` } value={ colors[part] } onChange={ (hex) => onChange(part, hex) } />
        )) }
      </div>
    </Panel>
  );
}

/** The four Callout tones with their measured contrast, and fields to try other colors against the same checks. */
function Banners({ theme }) {
  const start = React.useMemo(() => fromTheme(theme), [theme]);
  // Held in memory only, and dropped when the theme changes: the page always starts from the theme.
  const [edits, setEdits] = React.useState({});
  React.useEffect(() => { setEdits({}); }, [theme]);
  const [copyLabel, copy] = useCopy('Copy Banner Values');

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
    <section className="bc-section bc-banners" id="banners">
      <h2 className="bc-h2"><T>Banners</T></h2>
      <p><T>
        The four Callout tones in the theme you have chosen, with what each is held to. Change a fill, an outline or
        an icon color and the banner and its numbers follow as you type.
      </T></p>
      <Panel className="bc-key" padding="small">
        <ul>
          <li><T><strong>Color in the fill:</strong> how much color the background holds (its chroma in OKLCH). A short bar is nearly grey; a long bar is clearly tinted. There is no least value: it is here to compare the four.</T></li>
          <li><T><strong>Outline:</strong> how well the edge shows on a card and on the page. The tick is 3:1, the least a shape needs to be seen (WCAG 1.4.11).</T></li>
          <li><T><strong>Words and icon on the fill:</strong> the words need 4.5:1 (WCAG 1.4.3), the icon 3:1.</T></li>
        </ul>
      </Panel>

      <div className="bc-actions">
        <Button type="primary" size="small" className="bc-copy" onClick={ () => copy(css) }>{ tx(copyLabel) }</Button>
        <Button type="secondary" size="small" className="bc-reset-all" disabled={ !anyChanged } onClick={ () => setEdits({}) }>{ tx('Reset All') }</Button>
        <span className="bc-status" role="status">{ anyChanged ? tx('Changed by hand. Nothing is saved: a reload or a new theme starts again.') : fill('Showing {theme} as it ships.', { theme: theme.name }) }</span>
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

      <div className="bc-values">
        <h3 className="bc-h3"><T>The Banner Values</T></h3>
        <p><T>
          Copy Banner Values gives these lines. The fill and the outline belong to the banner alone. The icon color is the
          theme's own tone, which tags, toasts and buttons use too: change it in the theme, not for one banner.
        </T></p>
        <pre className="bc-css" tabIndex={ 0 } aria-label={ tx('The banner colors as CSS variables') }>{ css }</pre>
      </div>
    </section>
  );
}

const WHITE = '#FFFFFF';
const BLACK = '#000000';
const better = (ground, a, b) => (contrast(a, ground) >= contrast(b, ground) ? a : b);
const RULES = {
  text: 'WCAG 1.4.3',
  shape: 'WCAG 1.4.11',
  apart: 'WCAG 1.4.1',
  ring: 'WCAG 1.4.11, 2.4.7',
};

/**
 * Everything measured for one color on one ground. `on` is the color of words set on the color (white or black,
 * whichever reads better); `words` is the text around it (the theme's, or white or black where the theme's does not
 * read on a ground of your own); the hover and pressed fills are NURVUS's own steps (PRESS_MIX).
 */
function measure(color, ground, theme) {
  const on = better(color, WHITE, BLACK);
  const words = contrast(theme.colors.text, ground) >= 4.5 ? theme.colors.text : better(ground, WHITE, BLACK);
  const hover = mixHex(color, opposite(on), PRESS_MIX.hover);
  const pressed = mixHex(color, opposite(on), PRESS_MIX.pressed);
  const track = mixHex(color, words, 0.9);
  const onGround = contrast(color, ground);
  const onName = on === WHITE ? 'white' : 'black';
  return { on, onName, words, hover, pressed, track, onGround, onColor: contrast(on, color), onHover: contrast(on, hover), onPressed: contrast(on, pressed), apart: contrast(color, words), trackOnGround: contrast(track, ground) };
}

/** What the color can be used for on this ground: the one-glance answer. */
function usesOf(m) {
  return [
    { id: 'body', name: 'Body Text', pass: m.onGround >= 4.5 },
    { id: 'large', name: 'Large Text', pass: m.onGround >= 3 },
    { id: 'icon', name: 'Icon', pass: m.onGround >= 3 },
    { id: 'link', name: 'Link', pass: m.onGround >= 4.5 },
    { id: 'fill', name: `Button Fill, ${m.onName} words`, pass: m.onGround >= 3 && m.onColor >= 4.5 && m.onHover >= 4.5 && m.onPressed >= 4.5 },
    { id: 'outline', name: 'Outline Button', pass: m.onGround >= 4.5 },
    { id: 'ring', name: 'Focus Ring', pass: m.onGround >= 3 },
    { id: 'field-edge', name: 'Field Edge', pass: m.onGround >= 3 },
    { id: 'field-text', name: 'Field Text', pass: m.onGround >= 4.5 },
    { id: 'checked', name: 'Checked Box', pass: m.onGround >= 3 && m.onColor >= 3 },
  ];
}

/** One sample: the real component on the ground, beside what is measured on it. */
function Sample({ id, name, vars, ground, words, children, rows, note }) {
  return (
    <div className="cc-sample" data-sample={ id }>
      <div className="cc-stage" style={ { '--nv-bg': ground, '--nv-surface': ground, '--nv-raised': ground, '--nv-text': words, background: ground, color: 'var(--nv-text)', ...vars } }>
        { children }
      </div>
      <div className="cc-measures">
        <h4 className="cc-h4">{ tx(name) }</h4>
        { rows }
        { note && <p className="cc-note">{ tx(note) }</p> }
      </div>
    </div>
  );
}

function LiveCheckbox({ label, start }) {
  const [checked, setChecked] = React.useState(start);
  return <Checkbox label={ label } checked={ checked } onChange={ setChecked } />;
}

/** One color on one ground, drawn on the components that would carry it and measured against each one's rule. */
function Tester({ theme }) {
  const start = React.useMemo(() => ({ color: theme.colors.accent, on: 'page', custom: theme.colors.surface }), [theme]);
  // Held in memory only, and dropped when the theme changes.
  const [state, setState] = React.useState(start);
  React.useEffect(() => { setState(start); }, [start]);
  const [copyLabel, copy] = useCopy('Copy Values');

  const { color } = state;
  const ground = state.on === 'page' ? theme.colors.bg : state.on === 'card' ? theme.colors.surface : state.custom;
  const groundName = state.on === 'page' ? 'the page' : state.on === 'card' ? 'a card' : 'your own color';   // English: it is in the copied CSS too
  const m = measure(color, ground, theme);
  const uses = usesOf(m);
  const changed = state.color !== start.color || state.on !== start.on || state.custom !== start.custom;
  const passes = uses.filter((u) => u.pass).length;

  const css = [
    `/* ${color} on ${ground} (${theme.name}, ${groundName}): ${m.onGround.toFixed(2)}:1. */`,
    `--nv-accent: ${color};`,
    `--nv-accent-fill: ${color};`,
    `--nv-on-accent: ${m.on};`,
    `--nv-accent-press: ${opposite(m.on)};`,
    '',
  ].join('\n');

  const c = color;
  const text = (id, label, extra = {}) => <Bar id={ id } label={ label } rule={ `4.5:1, ${RULES.text}` } value={ m.onGround } full={ 14 } min={ 4.5 } color={ c } { ...extra } />;
  const shape = (id, label, value = m.onGround, rule = RULES.shape) => <Bar id={ id } label={ label } rule={ `3:1, ${rule}` } value={ value } full={ 14 } min={ 3 } color={ c } />;

  return (
    <>
      <section className="cc-test" aria-label={ tx('Test a color') }>
        <div className="cc-inputs">
          <ColorField label={ tx('Color') } value={ color } onChange={ (hex) => setState((s) => ({ ...s, color: hex })) } />
          <div className="cc-on">
            <SegmentedControl
              label={ tx('On') }
              value={ state.on }
              onChange={ (on) => setState((s) => ({ ...s, on })) }
              options={ [{ value: 'page', label: tx('Page') }, { value: 'card', label: tx('Card') }, { value: 'custom', label: tx('Your Own') }] }
            />
            { state.on === 'custom' && <ColorField label={ tx('Background') } value={ state.custom } onChange={ (hex) => setState((s) => ({ ...s, custom: hex })) } /> }
          </div>
          <div className="cc-buttons">
            <Button type="primary" size="small" className="cc-copy" onClick={ () => copy(css) }>{ tx(copyLabel) }</Button>
            <Button type="secondary" size="small" className="cc-reset" disabled={ !changed } onClick={ () => setState(start) }>{ tx('Reset') }</Button>
          </div>
        </div>

        <Panel padding="small">
          <div className="cc-summary">
          <div className="cc-ratio">
            <span className="cc-chip" style={ { background: ground, color } } aria-hidden="true">Aa</span>
            <p role="status">
              <strong className="cc-ratio-number">{ m.onGround.toFixed(2) }:1</strong>
              { ` ${fill('{color} on {ground} ({hex}). Passes {passes} of {all} uses.', { color, ground: tx(groundName), hex: ground, passes, all: uses.length })}` }
            </p>
          </div>
          <ul className="cc-uses" aria-label={ tx('What this color can be used for here') }>
            { uses.map((u) => (
              <li key={ u.id } data-use={ u.id } data-pass={ u.pass }>
                <Icon name={ u.pass ? 'check' : 'close' } aria-hidden="true" />
                { u.id === 'fill' ? fill('Button Fill, {color} words', { color: tx(m.onName) }) : tx(u.name) }
                <span className="bc-sr">{ tx(u.pass ? ': passes' : ': fails') }</span>
              </li>
            )) }
          </ul>
          <pre className="cc-css" tabIndex={ 0 } aria-label={ tx('This color as CSS variables') }>{ css }</pre>
          </div>
        </Panel>
      </section>

      <section className="bc-section" data-group="text">
        <h2 className="bc-h2"><T>Text</T></h2>
        <p><T>Words that are read need 4.5:1 against what they sit on. Large text (24px, or 18.66px bold) needs 3:1: thicker strokes are easier to make out. The fainter tick is the stricter AAA level, shown but not required.</T></p>
        <Sample id="body" name="Body Text" ground={ ground } words={ m.words } vars={ { '--nv-text': c } } rows={ text('body', tx('Words on the ground'), { aaa: 7 }) }>
          <Text as="p" variant="body">Photos are kept for 30 days after a run ends.</Text>
        </Sample>
        <Sample id="large" name="Large Text" ground={ ground } words={ m.words } vars={ { '--nv-text': c } } rows={ <Bar id="large" label={ tx('Words on the ground') } rule={ `3:1, ${RULES.text}` } value={ m.onGround } full={ 14 } min={ 3 } aaa={ 4.5 } color={ c } /> }>
          <Text as="p" variant="display">128 Orders</Text>
        </Sample>
      </section>

      <section className="bc-section" data-group="graphics">
        <h2 className="bc-h2"><T>Graphics</T></h2>
        <p><T>A shape that carries meaning (an icon, a status mark) needs 3:1 against what it sits on. A shape that only decorates, and a control that is switched off, have no least value: nothing is lost when they are not seen.</T></p>
        <Sample id="icon" name="Icon That Carries Meaning" ground={ ground } words={ m.words } vars={ { color: c } } rows={ shape('icon', tx('Icon on the ground')) }>
          <span className="cc-icons"><Icon name="bell" size={ 24 } label="Notifications" /><Icon name="check-circle" size={ 24 } label="Done" /><Icon name="map-pin" size={ 24 } label="Place" /></span>
        </Sample>
        <Sample
          id="badge"
          name="Badge"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-accent-fill': c, '--nv-on-accent': m.on } }
          rows={ <>
            { shape('badge', tx('Fill on the ground')) }
            <Bar id="badge-count" label={ fill('Its number ({color}) on the fill', { color: tx(m.onName) }) } rule={ `4.5:1, ${RULES.text}` } value={ m.onColor } full={ 14 } min={ 4.5 } color={ c } />
          </> }
        >
          <span className="cc-icons"><Badge count={ 4 } tone="accent" /><Badge count={ 12 } tone="accent" label="12 to review"><Icon name="bell" size={ 24 } /></Badge></span>
        </Sample>
        <Sample id="divider" name="Divider" ground={ ground } words={ m.words } vars={ {} } rows={ <Bar id="divider" label={ tx('Line on the ground') } rule={ tx('No least value: it decorates') } value={ m.onGround } full={ 14 } color={ c } /> }>
          <div className="cc-wide" style={ { '--nv-border': c } }><Divider /></div>
        </Sample>
        <Sample id="disabled" name="A Control That Is Off" ground={ ground } words={ m.words } vars={ { '--nv-accent-fill': c, '--nv-on-accent': m.on } } rows={ <Bar id="disabled" label={ tx('Fill on the ground, at full strength') } rule={ tx('No least value: it cannot be used') } value={ m.onGround } full={ 14 } color={ c } /> }>
          <Button type="primary" disabled>Send Report</Button>
        </Sample>
      </section>

      <section className="bc-section" data-group="interactive">
        <h2 className="bc-h2"><T>Interactive Controls</T></h2>
        <p><T>The words of a control need 4.5:1, and the shape that says it is a control (a fill, an edge, a focus ring) needs 3:1 against what is around it. The hovered and pressed fills are the steps NURVUS works out from the color, each held to the same 4.5:1 for its words.</T></p>
        <Sample
          id="link"
          name="Link in a Sentence"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-accent': c } }
          rows={ <>
            { text('link', tx('Link on the ground')) }
            { shape('link-apart', tx('Link against the words around it'), m.apart, RULES.apart) }
          </> }
          note="The second row applies to a link with no underline, which would be told from its sentence by color alone. A NURVUS Link is underlined, so it does not depend on it."
        >
          <Text as="p" variant="body">Read the <Link href="#/Themes/Color contrast" onClick={ (event) => event.preventDefault() }>terms of the plan</Link> before you send the run.</Text>
        </Sample>
        <Sample
          id="fill"
          name="Filled Button"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-on-accent': m.on, '--nv-accent-press': opposite(m.on) } }
          rows={ <>
            { shape('fill', tx('Fill on the ground')) }
            <Bar id="fill-label" label={ fill('Words ({color}) on the fill', { color: tx(m.onName) }) } rule={ `4.5:1, ${RULES.text}` } value={ m.onColor } full={ 14 } min={ 4.5 } color={ c } />
            <Bar id="fill-hover" label={ fill('Words on the hovered fill, {hex}', { hex: m.hover }) } rule={ `4.5:1, ${RULES.text}` } value={ m.onHover } full={ 14 } min={ 4.5 } color={ m.hover } />
            <Bar id="fill-pressed" label={ fill('Words on the pressed fill, {hex}', { hex: m.pressed }) } rule={ `4.5:1, ${RULES.text}` } value={ m.onPressed } full={ 14 } min={ 4.5 } color={ m.pressed } />
          </> }
        >
          <span className="cc-buttons-row">
            { [['At Rest', c], ['Hovered', m.hover], ['Pressed', m.pressed]].map(([label, fill]) => (
              <span key={ label } className="cc-fixed" style={ { '--nv-accent-fill': fill } }><Button type="primary" size="small" tabIndex={ -1 } aria-hidden="true">{ label }</Button></span>
            )) }
          </span>
        </Sample>
        <Sample
          id="outline"
          name="Outline and Ghost Buttons"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-text': c, '--nv-border-strong': c, '--nv-accent': c } }
          rows={ <>
            { text('outline-words', tx('Words on the ground')) }
            { shape('outline-edge', tx('Outline on the ground')) }
          </> }
        >
          <span className="cc-buttons-row"><Button type="outline" size="small">Export</Button><Button type="ghost" tone="accent" size="small">Details</Button></span>
        </Sample>
        <Sample id="ring" name="Focus Ring" ground={ ground } words={ m.words } vars={ {} } rows={ shape('ring', tx('Ring on the ground'), m.onGround, RULES.ring) }>
          <span className="cc-ring" style={ { outlineColor: c } }><Button type="secondary" size="small" tabIndex={ -1 } aria-hidden="true">Save</Button></span>
        </Sample>
      </section>

      <section className="bc-section" data-group="inputs">
        <h2 className="bc-h2"><T>Inputs</T></h2>
        <p><T>The edge that shows where a field or a box is needs 3:1, and so does the mark inside a checked box against its fill. What is typed, and the placeholder a person reads before typing, are text: 4.5:1.</T></p>
        <Sample id="field-edge" name="Field Edge" ground={ ground } words={ m.words } vars={ { '--nv-border-strong': c } } rows={ shape('field-edge', tx('Edge on the ground')) }>
          <div className="cc-wide"><TextField label="Work order" defaultValue="WO-2291" /></div>
        </Sample>
        <Sample
          id="field-text"
          name="Typed Text and Placeholder"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-text-muted': c } }
          rows={ <>
            { text('field-text', tx('Typed text on the field')) }
            { text('placeholder', tx('Placeholder on the field')) }
          </> }
        >
          <div className="cc-wide cc-pair">
            <span style={ { '--nv-text': c } }><TextField label="Typed text" hideLabel defaultValue="Gate code 4471" /></span>
            <TextField label="Placeholder" hideLabel placeholder="Gate code, where to park" />
          </div>
        </Sample>
        <Sample
          id="checkbox"
          name="Checkbox"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-border-strong': c, '--nv-accent-fill': c, '--nv-on-accent': m.on } }
          rows={ <>
            { shape('check-edge', tx('Empty box’s edge on the ground')) }
            { shape('check-fill', tx('Checked fill on the ground')) }
            { shape('check-mark', fill('Tick ({color}) on the fill', { color: tx(m.onName) }), m.onColor) }
          </> }
        >
          <span className="cc-buttons-row"><LiveCheckbox label="Not chosen" start={ false } /><LiveCheckbox label="Chosen" start /></span>
        </Sample>
        <Sample
          id="slider"
          name="Slider"
          ground={ ground }
          words={ m.words }
          vars={ { '--nv-border-strong': c, '--nv-accent-fill': c, '--nv-accent': c } }
          rows={ <>
            { shape('slider-thumb', tx('Thumb and filled part on the ground')) }
            <Bar id="slider-track" label={ fill('Empty track on the ground, {hex}', { hex: m.track }) } rule={ `3:1, ${RULES.shape}` } value={ m.trackOnGround } full={ 14 } min={ 3 } color={ m.track } />
          </> }
          note="The empty track is drawn as the color with a tenth of the text color in it, so it holds up on a card as well as on the page."
        >
          <div className="cc-wide"><Slider label="Photo quality" defaultValue={ 60 } /></div>
        </Sample>
      </section>
    </>
  );
}

/** Color Contrast: one color tested against each kind of rule, then the four banners. */
export default function ColorContrast() {
  const theme = useDocsTheme();
  return (
    <div className="dx-page bc">
      <h1 className="dx-page-title">{ t('Color Contrast') }</h1>
      <p className="dx-lede"><T>
        Test a color before you use it. Text, graphics, controls and inputs are held to different rules; this page
        draws your color on the real components and measures each one against its own. It starts from the accent of
        the theme you have chosen. Nothing is saved.
      </T></p>
      <Tester theme={ theme } />
      <Banners theme={ theme } />
    </div>
  );
}
