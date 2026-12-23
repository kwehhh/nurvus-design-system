/**
 * A theme's look (src/themes/look.json): what it sets besides its colours, as the --nv-* tokens tools/build-tokens.js
 * writes into its [data-theme] block. Only the parts a theme sets: a theme that leaves one out gets none of its tokens,
 * so the parts' var() fallbacks draw what NURVUS always has (src/styles/variables.scss: corner(), face(), raised()…).
 * @nurvus/native reads the same look from its theme (native/build.mjs copies it, with these shadows).
 */
import { contrast } from './contrast.mjs';

/** How far a frame's bevel reaches in (2px of edges and 1px of face): where a title bar starts. */
export const BEVEL_FRAME = 3;

/** The bevel's shadows, as CSS box-shadows (React Native's boxShadow takes the same). */
export function bevelShadows(b) {
  const raised = `inset -1px -1px 0 ${b.dark}, inset 1px 1px 0 ${b.light}, inset -2px -2px 0 ${b.darkInner}, inset 2px 2px 0 ${b.lightInner}`;
  return {
    raised,
    // Pressed: the raised edges the other way round.
    pressed: `inset -1px -1px 0 ${b.light}, inset 1px 1px 0 ${b.dark}, inset -2px -2px 0 ${b.lightInner}, inset 2px 2px 0 ${b.darkInner}`,
    // A field: sunk, its inner edge the darkest.
    field: `inset -1px -1px 0 ${b.light}, inset 1px 1px 0 ${b.darkInner}, inset -2px -2px 0 ${b.lightInner}, inset 2px 2px 0 ${b.dark}`,
    // The default button (a primary): raised, in a dark ring.
    default: `0 0 0 1px ${b.dark}, ${raised}`,
  };
}

/** The look's tokens for one theme, [name, value] in order (names without --nv-). type: src/styles/type.json. */
export function lookTokens(theme, type) {
  const l = theme.look || {};
  const out = [];
  if (l.fonts?.sans) out.push(['font-sans', l.fonts.sans]);
  if (l.fonts?.ui) out.push(['font-ui', l.fonts.ui]);
  if (l.corners !== undefined) out.push(['corners', String(l.corners)]);
  if (l.bevel) {
    const b = l.bevel;
    const s = bevelShadows(b);
    out.push(['bevel-face', b.face], ['bevel-face-hover', b.faceHover || b.face], ['on-bevel', b.ink], ['bevel-edge', 'transparent'],
      ['bevel-raised', s.raised], ['bevel-pressed', s.pressed], ['bevel-field', s.field], ['bevel-default', s.default],
      ['bevel-frame', `${BEVEL_FRAME}px`]);
  }
  if (l.titleBar) {
    const t = l.titleBar;
    out.push(['title-bar', t.to && t.to !== t.from ? `linear-gradient(90deg, ${t.from}, ${t.to})` : t.from], ['on-title-bar', t.text],
      ['title-bar-on', '1'], ['title-bar-font', l.fonts?.ui || l.fonts?.sans || type.font.sans],
      ['title-bar-size', 'var(--nv-type-caption-size)'], ['title-bar-line', 'var(--nv-type-caption-line)'],
      ['title-bar-tracking', 'var(--nv-type-caption-tracking)']);
  }
  return out;
}

/** Problems with a theme's look: unknown parts or keys, and words under 4.5:1 on the bevel's face or a title bar. */
export function checkLook(theme, look) {
  const l = theme.look;
  if (!l) return [];
  const problems = [];
  Object.keys(l).forEach((part) => {
    if (!look[part] || part === 'about') { problems.push(`look.${part} is not in look.json`); return; }
    const keys = look[part].keys;
    if (keys && typeof l[part] === 'object') Object.keys(l[part]).forEach((k) => { if (!keys[k]) problems.push(`look.${part}.${k} is not in look.json`); });
  });
  if (l.corners !== undefined && !(typeof l.corners === 'number' && l.corners >= 0 && l.corners <= 1)) problems.push('look.corners must be a number from 0 to 1');
  const words = (fg, bg, what) => { const r = contrast(fg, bg); if (r < 4.5) problems.push(`${what} ${r.toFixed(2)}:1 < 4.5`); };
  if (l.bevel) {
    ['face', 'ink', 'light', 'lightInner', 'dark', 'darkInner'].forEach((k) => { if (!l.bevel[k]) problems.push(`look.bevel.${k} is missing`); });
    if (l.bevel.ink && l.bevel.face) words(l.bevel.ink, l.bevel.face, 'bevel ink on face');
    if (l.bevel.ink && l.bevel.faceHover) words(l.bevel.ink, l.bevel.faceHover, 'bevel ink on faceHover');
  }
  if (l.titleBar) {
    ['from', 'text'].forEach((k) => { if (!l.titleBar[k]) problems.push(`look.titleBar.${k} is missing`); });
    if (l.titleBar.text) [l.titleBar.from, l.titleBar.to].filter(Boolean).forEach((c) => words(l.titleBar.text, c, `title bar text on ${c}`));
  }
  return problems;
}
