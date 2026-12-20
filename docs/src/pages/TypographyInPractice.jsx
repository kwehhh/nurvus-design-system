import React from 'react';
import { Button, Callout, Link, Text, TextField } from '@nurvus/ui';
import { href } from '../router';
import './SignIn.scss';

// Foundations › Typography › In Practice (John, 20 Dec 2026: "is there a page on nurvus that shows all the font sizes
// in practice?", then of a sign-in card with every text labelled by role and size: "YES"). The card is Patterns ›
// Sign In's, from NURVUS's parts. Every label is read from the card as the browser draws it (size, line, weight), and
// names the type role when the size and the line are a role's, so a label can never say what the CSS no longer does.

const ROLES = ['title', 'body', 'caption', 'mono'];
const PARTS = [
  { sel: '.ty-ip-title', name: 'Text', how: 'variant="title"' },
  { sel: '.ty-ip-lead', name: 'Text', how: 'variant="body", muted' },
  { sel: '.callout-text', name: 'Callout', how: 'its message' },
  { sel: '.text-field-label', name: 'TextField', how: 'its label' },
  { sel: '.text-field-input', name: 'TextField', how: 'size="large", what you type' },
  { sel: '.sign-in-forgot', name: 'Link', how: 'Forgot your password?' },
  { sel: '.sign-in-submit', name: 'Button', how: 'size="large"' },
  { sel: '.sign-in-switch', name: 'Text', how: 'variant="caption", muted; its Link 600' },
];
const WIDE = 760; // the card (440), the labels (260) and the room between: below it, numbers and a list

const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
const near = (a, b) => Math.abs(a - b) < 0.05;
const tokenPx = (name) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return /rem$/.test(v) ? parseFloat(v) * remPx() : parseFloat(v);
};

/** What a text is: its size on its line and its weight, and the role whose size and line those are, if any. */
function describe(el) {
  const s = getComputedStyle(el);
  const size = Math.round(parseFloat(s.fontSize) * 100) / 100;
  const line = Math.round(parseFloat(s.lineHeight) * 100) / 100;
  const weight = s.fontWeight;
  const role = ROLES.find((r) => near(tokenPx(`--nv-type-${r}-size`), size) && near(tokenPx(`--nv-type-${r}-line`), line));
  const roleWeight = role && getComputedStyle(document.documentElement).getPropertyValue(`--nv-type-${role}-weight`).trim();
  let says;
  if (!role) says = 'its own size';
  else if (String(roleWeight) === weight) says = `the ${role} role`;
  else says = `the ${role} size, at ${weight}`;
  return { size, line, weight, role: role || '', says };
}

export default function TypographyInPractice() {
  const box = React.useRef(null);
  const [wide, setWide] = React.useState(true);
  const [items, setItems] = React.useState([]);

  const measure = React.useCallback(() => {
    const root = box.current;
    if (!root) return;
    const card = root.querySelector('.ty-ip-card');
    const at = root.getBoundingClientRect();
    const isWide = at.width >= WIDE;
    const found = PARTS.map((p, i) => {
      const el = card.querySelector(p.sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { n: i + 1, ...p, ...describe(el), y: r.top - at.top + r.height / 2 };
    }).filter(Boolean);
    // Labels at their text's height, pushed down where two would touch (a label is 40 tall on a desk, a number 24).
    const tall = isWide ? 44 : 26;
    let last = -Infinity;
    for (const it of found) { it.at = Math.max(it.y, last + tall); last = it.at; }
    setWide(isWide);
    setItems(found);
  }, []);

  React.useLayoutEffect(() => {
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(box.current);
    const theme = new MutationObserver(measure);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });
    document.fonts?.ready.then(measure);
    return () => { resize.disconnect(); theme.disconnect(); };
  }, [measure]);

  const stop = (event) => event.preventDefault();
  return (
    <figure className="ty-ip" data-wide={ wide } aria-label="A sign-in card with each of its texts labelled by size">
      <div className="ty-ip-stage" ref={ box }>
        <section className="sign-in-card ty-ip-card">
          <div className="sign-in-head">
            <Text as="p" variant="title" className="ty-ip-title">Sign In</Text>
            <Text as="p" variant="body" tone="muted" className="ty-ip-lead">Welcome back. Your notes are waiting.</Text>
          </div>
          <div className="sign-in-alerts">
            <Callout tone="info">You&apos;re signed out. Your notes are kept in your account.</Callout>
          </div>
          <form className="sign-in-form" onSubmit={ stop } noValidate>
            <TextField label="Email" type="email" size="large" defaultValue="you@example.com" />
            <TextField label="Password" type="password" size="large" />
            <Link className="sign-in-forgot" href={ href('Patterns', 'Sign in') }>Forgot your password?</Link>
            <Button type="primary" size="large" htmlType="submit" className="sign-in-submit">Sign In</Button>
          </form>
          <Text as="p" variant="caption" tone="muted" className="sign-in-switch">
            New here? <Link href={ href('Patterns', 'Sign in') }>Create an account</Link>
          </Text>
        </section>
        { items.map((it) => (
          <React.Fragment key={ it.n }>
            { wide ? (
              <svg className="ty-ip-leader" aria-hidden="true" style={ { top: Math.min(it.y, it.at) - 1, height: Math.abs(it.at - it.y) + 2 } }>
                <polyline points={ `0,${it.y - Math.min(it.y, it.at) + 1} 12,${it.y - Math.min(it.y, it.at) + 1} 28,${it.at - Math.min(it.y, it.at) + 1} 40,${it.at - Math.min(it.y, it.at) + 1}` } />
              </svg>
            ) : null }
            <span className="ty-ip-mark" aria-hidden={ wide ? undefined : 'true' } style={ { top: it.at } } data-n={ it.n }>
              { wide ? (
                <>
                  <span className="ty-ip-what">{ it.name } <span>{ it.how }</span></span>
                  <span className="ty-ip-px" data-role={ it.role || undefined }>{ `${it.size} on ${it.line} · ${it.weight} · ${it.says}` }</span>
                </>
              ) : it.n }
            </span>
          </React.Fragment>
        )) }
      </div>
      { wide ? null : (
        <ol className="ty-ip-list">
          { items.map((it) => (
            <li key={ it.n }>
              <span className="ty-ip-what">{ it.name } <span>{ it.how }</span></span>
              <span className="ty-ip-px" data-role={ it.role || undefined }>{ `${it.size} on ${it.line} · ${it.weight} · ${it.says}` }</span>
            </li>
          )) }
        </ol>
      ) }
    </figure>
  );
}
