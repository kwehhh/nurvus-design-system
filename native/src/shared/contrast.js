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
 * Not toward the text color: in a dark theme that is
 * light, so white words would fall under 4.5:1 on hover and press in all five.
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
 * Raised: the color a thing lifted off the page takes, the lighter of the page (bg) and the card
 * (surface). White or near it in a light theme (the page in Apollo White and Dopamine, the card in Paper and
 * Newsprint), the raised card in a dark one. A derived token, as the press ones are: no theme picks it, every theme
 * gets it, as --nv-raised. The outline Button's fill.
 */
export function raisedOf(colors) {
  const { bg, surface } = colors;
  if (!isHex(bg) || !isHex(surface)) return isHex(bg) ? bg : surface;
  return luminance(surface) > luminance(bg) ? surface : bg;
}

/**
 * Shade: the other one, the darker of the page (bg) and the card (surface). Where a card that fades (Panel
 * variant="gradient") ends: it runs from raised at its top to shade at its foot, so the grey card in Apollo White, the
 * page in a dark theme and in Paper. Text is checked on both bg and surface, so it reads at every point between them.
 * A derived token, as raised is: every theme gets it, as --nv-shade.
 */
export function shadeOf(colors) {
  const { bg, surface } = colors;
  if (!isHex(bg) || !isHex(surface)) return isHex(surface) ? surface : bg;
  return luminance(surface) > luminance(bg) ? bg : surface;
}

/**
 * The two ends of a card that fades (Panel and StatTile, variant="gradient"): [top, foot], as --nv-fade-top and
 * --nv-fade-foot. A light theme: raised down to shade (white to the grey card). A dark theme: the raised card FADE_STEP
 * whiter at the top, down to the raised card FADE_STEP blacker: the whole card stays a lifted card. Ending on the page
 * (shade) made the foot heavy: the card sank into the page it sits on.
 */
export const FADE_STEP = 0.03;
export function fadeOf(colors) {
  const raised = raisedOf(colors); const shade = shadeOf(colors);
  const dark = isHex(colors.text) && isHex(colors.bg) && luminance(colors.bg) < luminance(colors.text);
  if (!dark || !isHex(raised)) return [raised, shade];
  return [mixHex('#FFFFFF', raised, FADE_STEP), mixHex('#000000', raised, FADE_STEP)];
}

/** A #RRGGBB color as [hue 0 to 360, saturation 0 to 1, lightness 0 to 1]. */
export function hslOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((shift) => ((n >> shift) & 255) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

/** hsl(h, s, l) as #RRGGBB. */
export function hexOfHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/**
 * A warning Callout's box. A light theme's warning is a dark amber, picked to be read as words on the page, and a tenth
 * of it washed into white is a tan that reads as beige, not as a warning; its edge at 40% was under 3:1 on the page.
 * So the box is worked out, in every theme, from the theme's own warning:
 *   light: the wash is the warning's hue turned 10 degrees toward yellow, fully saturated, at 88% lightness (a clear
 *          amber; Apollo White: #FFF0C2), and the edge the lightest step of the warning's hue that still reads 3:1 on
 *          the page and on a card (WARNING_EDGE_MIN: a hair over, so rounding never lands under).
 *   dark:  the warning is already bright there: the wash is 16% of it over the page, and the edge the warning itself.
 * The icon stays the warning, and the words text; both are checked on the wash (checkPress).
 */
export const WARNING_WASH = { turn: 10, lightness: 0.88, dark: 0.16 };
export const WARNING_EDGE_MIN = 3.1;
export function warningBox(colors) {
  const { warning, bg, surface, text } = colors;
  if (!isHex(warning) || !isHex(bg)) return null;
  const grounds = [bg, surface].filter(isHex);
  // A dark theme: the page is darker than its words.
  if (isHex(text) && luminance(bg) < luminance(text)) return { wash: mixHex(warning, bg, WARNING_WASH.dark), edge: warning };
  const [h, s] = hslOf(warning);
  const sat = Math.max(s, 0.9);
  let edge = warning;
  for (let l = 0.6; l > 0.05; l -= 0.005) {
    const step = hexOfHsl(h, sat, l);
    if (grounds.every((g) => contrast(step, g) >= WARNING_EDGE_MIN)) { edge = step; break; }
  }
  return { wash: hexOfHsl((h + WARNING_WASH.turn) % 360, 1, WARNING_WASH.lightness), edge };
}

/** A #RRGGBB color in OKLCH: { L 0 to 1, C chroma (0 is grey), h hue 0 to 360 }. */
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export function oklchOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((shift) => linear(((n >> shift) & 255) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

/** oklch(L C h) as #RRGGBB; a chroma the screen cannot show (sRGB) is lowered, 0.002 at a time, until it can. */
export function hexOfOklch(L, C, h) {
  const rad = (h * Math.PI) / 180;
  for (let c = C; ; c -= 0.002) {
    const a = Math.max(c, 0) * Math.cos(rad);
    const b = Math.max(c, 0) * Math.sin(rad);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) {
      return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    }
  }
}

/**
 * A danger, success or info Callout's box. A tenth of a light theme's tone washed into white leaves almost no color
 * in the fill (chroma 0.013 to 0.016 in Apollo White), so the three read as one grey family beside the amber warning.
 * So a light theme's fill is worked out in OKLCH, where equal numbers look equally light and equally vivid:
 *   light: the fill is the tone's hue at lightness 0.956 (never lighter than a step under the page) with chroma 0.03;
 *          success takes 0.04, and a leaf green (hue 150) where the theme's success is a teal, which reads as blue
 *          beside info. A success whose hue is already a leaf green (130 to 155) keeps its hue and its edge; a teal's
 *          edge is the leaf green at lightness 0.56, chroma 0.14, darkened until it reads 3:1 on the page and a card.
 *          Danger's and info's edge is the tone itself.
 *   dark:  the tones are bright there and a tenth of one over the page already shows: unchanged.
 * The icon stays the tone, and the words text; both are checked on the fill (checkPress).
 */
export const CALLOUT_FILL = { lightness: 0.956, underPage: 0.012, chroma: { danger: 0.03, info: 0.03, success: 0.04 } };
export const SUCCESS_LEAF = { hue: 150, from: 130, to: 155, lightness: 0.56, chroma: 0.14 };
export const CALLOUT_WASH_SHARE = 0.1;
export function calloutBox(colors, tone) {
  if (tone === 'warning') return warningBox(colors);
  const { bg, surface, text } = colors;
  const color = colors[tone];
  if (!isHex(color) || !isHex(bg)) return null;
  if (isHex(text) && luminance(bg) < luminance(text)) return { wash: mixHex(color, bg, CALLOUT_WASH_SHARE), edge: color };
  const grounds = [bg, surface].filter(isHex);
  let { h } = oklchOf(color);
  let edge = color;
  if (tone === 'success' && (h < SUCCESS_LEAF.from || h > SUCCESS_LEAF.to)) {
    h = SUCCESS_LEAF.hue;
    for (let L = SUCCESS_LEAF.lightness; L > 0.05; L -= 0.005) {
      edge = hexOfOklch(L, SUCCESS_LEAF.chroma, h);
      if (grounds.every((g) => contrast(edge, g) >= WARNING_EDGE_MIN)) break;
    }
  }
  const L = Math.min(CALLOUT_FILL.lightness, oklchOf(bg).L - CALLOUT_FILL.underPage);
  return { wash: hexOfOklch(L, CALLOUT_FILL.chroma[tone] || 0.03, h), edge };
}

/**
 * Every derived token a theme gets, by name (without --nv-): the press tokens, raised, shade, and each Callout tone's fill
 * (danger-wash, success-wash, info-wash, warning-wash) with the two edges that are not the tone itself (success-edge,
 * warning-edge): calloutBox, warningBox. The theme CSS writes them
 * after its roles (tools/build-tokens.js, Theme Studio's preview and its CSS), and @nurvus/native's themes carry them.
 */
export function derivedTokens(colors) {
  const out = pressTokens(colors);
  if (isHex(colors.bg) && isHex(colors.surface)) { out.raised = raisedOf(colors); out.shade = shadeOf(colors); const fade = fadeOf(colors); out['fade-top'] = fade[0]; out['fade-foot'] = fade[1]; }
  ['danger', 'success', 'info'].forEach((tone) => {
    const box = calloutBox(colors, tone);
    if (!box) return;
    out[`${tone}-wash`] = box.wash;
    if (tone === 'success') out['success-edge'] = box.edge;
  });
  const box = warningBox(colors);
  if (box) { out['warning-wash'] = box.wash; out['warning-edge'] = box.edge; }
  return out;
}

/**
 * The ink primary (Button type="primary" tone="ink"): filled with the text color, its words the page's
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
 * An outline button (Button outline): raised (raisedOf: white in a light theme) with a
 * hairline in border, its words text. Hovered and pressed, the text washes into that fill at 6% and 12% (the share of text); the
 * words are held to 4.5:1 on all three.
 */
export const OUTLINE_MIX = { rest: 0, hover: 0.06, pressed: 0.12 };

/**
 * A Callout: its tone (info, success, danger) washes the box at 10% over the page; a warning's wash is its own
 * (warningBox). The words stay text, held to 4.5:1 on each wash; the tone's icon to 3:1 on it. The edge
 * is the tone itself (a warning's: warningBox), held to 3:1 on the page and on a card, so the box's shape is seen
 * (WCAG 1.4.11); at 40% of the tone it read 1.8 to 2.9:1 in every theme.
 */
export const CALLOUT_WASH = 0.1;
export const CALLOUT_TONES = ['info', 'success', 'warning', 'danger'];
export const GHOST_GROUNDS = ['bg', 'surface'];

/**
 * A code Tag (Tag variant="code", a mono look any app can use, from johnyagiz.dev's tech words):
 * no edge, its fill a tint at 12% over whatever it sits on, its words text. The tint by tone: neutral and
 * accent take accent-fill (on Tokyo Neon #504FF6 at 12%, johnyagiz.dev's), a status tone its own colour. The words are held to
 * 4.5:1 on each tint over the page and over a card.
 */
export const TAG_CODE_TINT = 0.12;
// A solid Tag: neutral's fill is the text colour at this share with the page's; its words are the page's colour.
export const TAG_SOLID_MIX = 0.8;
// A solid Tag's fill and its words, by tone (roles; 'mix' = the text at TAG_SOLID_MIX with bg).
export const TAG_SOLID = { neutral: ['mix', 'bg'], accent: ['accent-fill', 'on-accent'], danger: ['danger-fill', 'on-danger'], success: ['success', 'bg'], warning: ['warning', 'bg'], info: ['info', 'bg'] };
// A sunken SegmentedControl: the white in its chosen one's fill (over raised); its track is shade.
export const SEGMENTED_LIFT = 0.08;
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
  // Callout: the words (text) on each tone's wash over the page, 4.5:1; the icon (the tone itself) on it, 3:1; the
  // edge on the page and on a card, 3:1.
  CALLOUT_TONES.filter((tone) => isHex(theme.colors[tone]) && isHex(theme.colors.bg) && isHex(theme.colors.text)).forEach((tone) => {
    const box = calloutBox(theme.colors, tone);
    const wash = box ? box.wash : mixHex(theme.colors[tone], theme.colors.bg, CALLOUT_WASH);
    const words = contrast(theme.colors.text, wash);
    rows.push({ token: 'text', against: `callout ${tone} wash`, ratio: words, min: 4.5, pass: words >= 4.5 });
    const icon = contrast(theme.colors[tone], wash);
    rows.push({ token: tone, against: `callout ${tone} wash (icon)`, ratio: icon, min: 3, pass: icon >= 3 });
    const edge = box ? box.edge : theme.colors[tone];
    GHOST_GROUNDS.filter((g) => isHex(theme.colors[g])).forEach((g) => {
      const shape = contrast(edge, theme.colors[g]);
      rows.push({ token: tone, against: `callout ${tone} edge on ${g}`, ratio: shape, min: 3, pass: shape >= 3 });
    });
  });
  // Anchor's heading ("On this page", 13 at 500) is text-subtle on the page: words people read, so 4.5:1, not the
  // role's 3:1 (FieldRun's heading is #646B7B).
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
  // A solid Tag (TAG_SOLID): its words on its fill, 4.5:1, each tone.
  Object.entries(TAG_SOLID).forEach(([tone, [fillRole, onRole]]) => {
    const fill = fillRole === 'mix' ? (isHex(text) && isHex(theme.colors.bg) ? mixHex(text, theme.colors.bg, TAG_SOLID_MIX) : null) : theme.colors[fillRole] || theme.colors[tone];
    const on = theme.colors[onRole] || theme.colors.bg;
    if (!isHex(fill) || !isHex(on)) return;
    const ratio = contrast(on, fill);
    rows.push({ token: onRole, against: `solid tag ${tone}`, ratio, min: 4.5, pass: ratio >= 4.5 });
  });
  // A sunken SegmentedControl (SEGMENTED_LIFT): its words on its track (shade) and on the chosen one, 4.5:1; the chosen
  // one's ring (border-strong) on the track, 3:1, what tells it by more than its fill.
  const both = isHex(theme.colors.bg) && isHex(theme.colors.surface);
  const shade = both ? shadeOf(theme.colors) : null;
  const lifted = both ? raisedOf(theme.colors) : null;
  // A card that fades (fadeOf): the words and the muted words on its top and on its foot, 4.5:1.
  if (both && isHex(text)) {
    fadeOf(theme.colors).forEach((ground, k) => {
      if (!isHex(ground)) return;
      ['text', 'text-muted'].forEach((role) => { const c = theme.colors[role]; if (!isHex(c)) return; const ratio = contrast(c, ground); rows.push({ token: role, against: k ? 'fading card foot' : 'fading card top', ratio, min: 4.5, pass: ratio >= 4.5 }); });
    });
  }
  if (isHex(shade) && isHex(lifted) && isHex(text)) {
    const muted = theme.colors['text-muted'];
    const ring = theme.colors['border-strong'];
    if (isHex(muted)) { const ratio = contrast(muted, shade); rows.push({ token: 'text-muted', against: 'sunken segmented track', ratio, min: 4.5, pass: ratio >= 4.5 }); }
    { const ratio = contrast(text, mixHex('#FFFFFF', lifted, SEGMENTED_LIFT)); rows.push({ token: 'text', against: 'sunken segmented chosen', ratio, min: 4.5, pass: ratio >= 4.5 }); }
    if (isHex(ring)) { const ratio = contrast(ring, shade); rows.push({ token: 'border-strong', against: 'sunken segmented track', ratio, min: 3, pass: ratio >= 3 }); }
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
  // Ghost tones. accent (and danger, with the red): blue words at rest, and hovered / pressed darkened toward the text
  // (GHOST_TONE_INK of the accent) over the accent's own 8% / 14%, held to 4.5:1. muted: text-muted words on
  // the text's wash, 4.5:1; an icon alone in text-subtle on the text's wash, 3:1 (an icon is not text, WCAG 1.4.11).
  GHOST_GROUNDS.filter((g) => isHex(theme.colors[g])).forEach((g) => {
    const ground = theme.colors[g];
    const tones = [
      ['accent', theme.colors.accent, 4.5, true],
      // danger: a red ghost, built as the accent tone is.
      ['danger', theme.colors.danger, 4.5, true],
      ['text-muted', theme.colors['text-muted'], 4.5, false],
      ['text-subtle', theme.colors['text-subtle'], 3, false],
    ];
    tones.filter(([, ink]) => isHex(ink)).forEach(([token, ink, min, darkens]) => {
      const rest = contrast(ink, ground);
      rows.push({ token, against: `ghost tone at rest on ${g}`, ratio: rest, min, pass: rest >= min });
      Object.entries(GHOST_MIX).forEach(([state, share]) => {
        const words = darkens && isHex(text) ? mixHex(ink, text, GHOST_TONE_INK[state]) : ink;
        // The wash: the accent's own; a grey ghost takes the text's, as a plain ghost does.
        const wash = darkens || !isHex(text) ? ink : text;
        const ratio = contrast(words, mixHex(wash, ground, share));
        rows.push({ token, against: `ghost tone ${state} on ${g}`, ratio, min, pass: ratio >= min });
      });
    });
    // LinkButton: the accent's words with no wash at all, darkened toward the text hovered and pressed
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
