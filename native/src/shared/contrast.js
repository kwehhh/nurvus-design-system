// COPIED by native/build.mjs from NURVUS's tools/contrast.mjs, as it is. Do not edit: change tools/contrast.mjs, then `npm run copy` in native/.
/**
 * WCAG 2 contrast for theme colors. Shared by tools/build-tokens.js (the
 * build-time check) and the styleguide's theme pages (the per-token column).
 * An ES module (.mjs) so Node (build-tokens), webpack (the old styleguide) and
 * Vite (the docs app) all load the same file.
 */

/** Relative luminance of a #RRGGBB color. */
export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [16, 8, 0]
    .map((shift) => ((n >> shift) & 255) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}

/** Contrast ratio of two #RRGGBB colors, 1 to 21. */
export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v);

/**
 * Every contrast check a theme must pass, from the `check` entries in
 * src/themes/roles.json. Returns one row per (token, against) pair.
 */
export function checkTheme(theme, roles) {
  const rows = [];
  Object.keys(roles).forEach((token) => {
    const rule = roles[token].check;
    if (!rule || rule.min <= 1) return;
    rule.against.forEach((against) => {
      const fg = theme.colors[token];
      const bg = theme.colors[against];
      if (!isHex(fg) || !isHex(bg)) return;
      const ratio = contrast(fg, bg);
      rows.push({ token, against, ratio, min: rule.min, pass: ratio >= rule.min });
    });
  });
  return rows;
}


/** The opposite of a #RRGGBB color, channel by channel (255 - c): white -> black, a dark ink -> a near white. */
export function opposite(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `#${(0xffffff - n).toString(16).padStart(6, '0').toUpperCase()}`;
}

/** `a` mixed with `b`, `share` of a (0 to 1), as CSS color-mix(in srgb, a share, b) draws it. */
export function mixHex(a, b, share) {
  const channels = (hex) => [16, 8, 0].map((s) => (parseInt(hex.slice(1), 16) >> s) & 255);
  const [x, y] = [channels(a), channels(b)];
  return `#${x.map((v, i) => Math.round(v * share + y[i] * (1 - share)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/**
 * A filled button's hover and press (Button primary and danger): its fill mixed
 * 86% and 74% toward the opposite of its own words, so the fill moves away
 * from them and the words only get clearer. Derived tokens, not roles: no theme
 * picks them, every theme gets them (--nv-accent-press, --nv-danger-press).
 * 2026-12-06: the fill mixed toward the text color, which in a dark theme is
 * light, so white words fell under 4.5:1 on hover and press in all five.
 */
export const PRESS = [
  { token: 'accent-press', fill: 'accent-fill', on: 'on-accent' },
  { token: 'danger-press', fill: 'danger-fill', on: 'on-danger' },
];
export const PRESS_MIX = { hover: 0.86, pressed: 0.74 };

/** A theme's press tokens: { 'accent-press': '#000000', 'danger-press': '#000000' }. */
export function pressTokens(colors) {
  return Object.fromEntries(PRESS.filter((p) => isHex(colors[p.on])).map((p) => [p.token, opposite(colors[p.on])]));
}

/**
 * Raised (20 Dec 2026): the color a thing lifted off the page takes, the lighter of the page (bg) and the card
 * (surface). White or near it in a light theme (the page in Apollo White and Dopamine, the card in Paper and
 * Newsprint), the raised card in a dark one. A derived token, as the press ones are: no theme picks it, every theme
 * gets it, as --nv-raised. The outline Button's fill (John, 20 Dec 2026: "YES white").
 */
export function raisedOf(colors) {
  const { bg, surface } = colors;
  if (!isHex(bg) || !isHex(surface)) return isHex(bg) ? bg : surface;
  return luminance(surface) > luminance(bg) ? surface : bg;
}

/**
 * Every derived token a theme gets, by name (without --nv-): the press tokens and raised. The theme CSS writes them
 * after its roles (tools/build-tokens.js, Theme Studio's preview and its CSS), and @nurvus/native's themes carry them.
 */
export function derivedTokens(colors) {
  const out = pressTokens(colors);
  if (isHex(colors.bg) && isHex(colors.surface)) out.raised = raisedOf(colors);
  return out;
}

/**
 * The ink primary (Button type="primary" tone="ink", 16 Dec 2026): filled with the text color, its words the page's
 * (black on a light theme, white on a dark one). Its fill is already the far end of the page's scale, so moving away
 * from its words leaves nothing to see (a hover 0.1 to 0.6 L* off its rest in the dark themes); it takes the filled
 * buttons' steps toward its words instead, 86% hovered and 74% pressed. The words are held to 4.5:1 on all three
 * fills, the shape (the fill) to 3:1 on the page and on a card (WCAG 1.4.11).
 */
export const INK_MIX = { rest: 1, hover: 0.86, pressed: 0.74 };

/**
 * A ghost button's hover and press (Button ghost): no fill at rest, then its
 * words' own color (text) at 8% and 14% over whatever it sits on, the page or
 * a card. The words stay text, so they are checked on both washes, on both.
 */
export const GHOST_MIX = { hover: 0.08, pressed: 0.14 };
/** A ghost's accent words hovered and pressed: this share of the accent, the rest the text (Button.scss). */
export const GHOST_TONE_INK = { hover: 0.86, pressed: 0.74 };

/**
 * An outline button (Button outline, 20 Dec 2026, John: "YES white"): raised (raisedOf: white in a light theme) with a
 * hairline in border, its words text. Hovered and pressed, the text washes into that fill at 6% and 12% (the share of text); the
 * words are held to 4.5:1 on all three.
 */
export const OUTLINE_MIX = { rest: 0, hover: 0.06, pressed: 0.12 };

/**
 * A Callout: its tone (info, success, warning, danger) washes the box at 10% over the page, and
 * the words stay text, held to 4.5:1 on each wash; the tone's icon to 3:1 on it (6 Dec 2026).
 */
export const CALLOUT_WASH = 0.1;
export const CALLOUT_TONES = ['info', 'success', 'warning', 'danger'];
export const GHOST_GROUNDS = ['bg', 'surface'];

/**
 * A code Tag (Tag variant="code", 20 Dec 2026, johnyagiz.dev's tech words: John, "Add it to NURVUS Tag: a mono look any
 * app can use"): no edge, its fill a tint at 12% over whatever it sits on, its words text. The tint by tone: neutral and
 * accent take accent-fill (on Tokyo Neon #504FF6 at 12%, his site's), a status tone its own colour. The words are held to
 * 4.5:1 on each tint over the page and over a card.
 */
export const TAG_CODE_TINT = 0.12;
export const TAG_CODE_TINTS = { neutral: 'accent-fill', accent: 'accent-fill', success: 'success', warning: 'warning', danger: 'danger', info: 'info' };

/**
 * The words on a hovered and a pressed filled, outline or ghost button, held to 4.5:1 like the words at rest; the ink
 * primary's words and shape (INK_MIX); Callout's washes; a code Tag's words on its tints (TAG_CODE_TINT); and Anchor's
 * heading in text-subtle on bg, 4.5:1.
 */
export function checkPress(theme) {
  const rows = [];
  PRESS.forEach((p) => {
    const fill = theme.colors[p.fill];
    const on = theme.colors[p.on];
    if (!isHex(fill) || !isHex(on)) return;
    Object.entries(PRESS_MIX).forEach(([state, share]) => {
      const ratio = contrast(on, mixHex(fill, opposite(on), share));
      rows.push({ token: p.on, against: `${p.fill} ${state}`, ratio, min: 4.5, pass: ratio >= 4.5 });
    });
  });
  // Callout: the words (text) on each tone's 10% wash over the page; the icon (the tone itself) on it at 3:1.
  CALLOUT_TONES.filter((tone) => isHex(theme.colors[tone]) && isHex(theme.colors.bg) && isHex(theme.colors.text)).forEach((tone) => {
    const wash = mixHex(theme.colors[tone], theme.colors.bg, CALLOUT_WASH);
    const words = contrast(theme.colors.text, wash);
    rows.push({ token: 'text', against: `callout ${tone} wash`, ratio: words, min: 4.5, pass: words >= 4.5 });
    const icon = contrast(theme.colors[tone], wash);
    rows.push({ token: tone, against: `callout ${tone} wash (icon)`, ratio: icon, min: 3, pass: icon >= 3 });
  });
  // Anchor's heading ("On this page", 13 at 500) is text-subtle on the page: words people read, so 4.5:1, not the
  // role's 3:1 (16 Dec 2026; John, of FieldRun's heading at #646B7B: "your pick is good").
  if (isHex(theme.colors['text-subtle']) && isHex(theme.colors.bg)) {
    const ratio = contrast(theme.colors['text-subtle'], theme.colors.bg);
    rows.push({ token: 'text-subtle', against: 'anchor heading on bg', ratio, min: 4.5, pass: ratio >= 4.5 });
  }
  const text = theme.colors.text;
  // The ink primary (INK_MIX): the page's color on the text color, at rest, hovered and pressed, 4.5:1; that fill
  // against the page and a card, 3:1.
  if (isHex(text) && isHex(theme.colors.bg)) {
    Object.entries(INK_MIX).forEach(([state, share]) => {
      const fill = mixHex(text, theme.colors.bg, share);
      const words = contrast(theme.colors.bg, fill);
      rows.push({ token: 'bg', against: `ink primary ${state}`, ratio: words, min: 4.5, pass: words >= 4.5 });
      GHOST_GROUNDS.filter((g) => isHex(theme.colors[g])).forEach((g) => {
        const shape = contrast(fill, theme.colors[g]);
        rows.push({ token: 'text', against: `ink primary ${state} fill on ${g}`, ratio: shape, min: 3, pass: shape >= 3 });
      });
    });
  }
  // The outline button (OUTLINE_MIX): text on raised, at rest, hovered and pressed, 4.5:1.
  const raised = raisedOf(theme.colors);
  if (isHex(text) && isHex(raised)) {
    Object.entries(OUTLINE_MIX).forEach(([state, share]) => {
      const ratio = contrast(text, mixHex(text, raised, share));
      rows.push({ token: 'text', against: `outline ${state}`, ratio, min: 4.5, pass: ratio >= 4.5 });
    });
  }
  GHOST_GROUNDS.filter((g) => isHex(text) && isHex(theme.colors[g])).forEach((g) => {
    Object.entries(GHOST_MIX).forEach(([state, share]) => {
      const ratio = contrast(text, mixHex(text, theme.colors[g], share));
      rows.push({ token: 'text', against: `ghost ${state} on ${g}`, ratio, min: 4.5, pass: ratio >= 4.5 });
    });
    // A code Tag (TAG_CODE_TINT): text on each tone's tint, 4.5:1.
    Object.entries(TAG_CODE_TINTS).filter(([, role]) => isHex(theme.colors[role])).forEach(([tone, role]) => {
      const ratio = contrast(text, mixHex(theme.colors[role], theme.colors[g], TAG_CODE_TINT));
      rows.push({ token: 'text', against: `code tag ${tone} on ${g}`, ratio, min: 4.5, pass: ratio >= 4.5 });
    });
  });
  // Ghost tones (8 Dec 2026). accent (and danger, with the red): blue words at rest, and hovered / pressed darkened toward the text
  // (GHOST_TONE_INK of the accent) over the accent's own 8% / 14%, held to 4.5:1. muted: text-muted words on
  // the text's wash, 4.5:1; an icon alone in text-subtle on the text's wash, 3:1 (an icon is not text, WCAG 1.4.11).
  GHOST_GROUNDS.filter((g) => isHex(theme.colors[g])).forEach((g) => {
    const ground = theme.colors[g];
    const tones = [
      ['accent', theme.colors.accent, 4.5, true],
      // danger (8 Dec 2026): a red ghost, built as the accent tone is.
      ['danger', theme.colors.danger, 4.5, true],
      ['text-muted', theme.colors['text-muted'], 4.5, false],
      ['text-subtle', theme.colors['text-subtle'], 3, false],
    ];
    tones.filter(([, ink]) => isHex(ink)).forEach(([token, ink, min, darkens]) => {
      const rest = contrast(ink, ground);
      rows.push({ token, against: `ghost tone at rest on ${g}`, ratio: rest, min, pass: rest >= min });
      Object.entries(GHOST_MIX).forEach(([state, share]) => {
        const words = darkens && isHex(text) ? mixHex(ink, text, GHOST_TONE_INK[state]) : ink;
        // The wash: the accent's own; a grey ghost takes the text's, as a plain ghost does (8 Dec 2026).
        const wash = darkens || !isHex(text) ? ink : text;
        const ratio = contrast(words, mixHex(wash, ground, share));
        rows.push({ token, against: `ghost tone ${state} on ${g}`, ratio, min, pass: ratio >= min });
      });
    });
    // LinkButton (8 Dec 2026): the accent's words with no wash at all, darkened toward the text hovered and pressed
    // (GHOST_TONE_INK), on the page and a card: 4.5:1 (its rest is the ghost tone's rest above).
    if (isHex(theme.colors.accent) && isHex(text)) {
      Object.entries(GHOST_TONE_INK).forEach(([state, share]) => {
        const ratio = contrast(mixHex(theme.colors.accent, text, share), ground);
        rows.push({ token: 'accent', against: `link button ${state} on ${g}`, ratio, min: 4.5, pass: ratio >= 4.5 });
      });
    }
  });
  return rows;
}
