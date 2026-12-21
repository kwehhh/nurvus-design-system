import { marked } from 'marked';

/**
 * A component's .md (styleguidist format) as an ordered list of parts:
 * { type: 'prose', html, titled } and { type: 'example', code, mode } where mode is
 * 'live' (```jsx), 'noeditor' (```jsx noeditor: preview only) or 'static'
 * (```jsx static: code only). The .md files are ours, so the HTML is trusted.
 *
 * Every example has a title, a `### ` line above its caption, and prose is
 * split there, so a part that opens with one is `titled`: the page starts its
 * Examples section at the first, and "On this page" lists each (John, 6 Dec
 * 2026: "on the anchor they do not show up like react styleguidist").
 */
// Each table in its own box that scrolls sideways when the table is wider than
// the screen, so the page never does (round 13; components/scrollBoxes.js).
function html(markdown) {
  return marked.parse(markdown).replace(/<table>/g, '<div class="dx-table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
}

export function parseExamples(markdown) {
  const parts = [];
  const fence = /```(jsx|js|javascript)?[ \t]*([a-z ]*)\n([\s\S]*?)\n```/g;
  let last = 0;
  let match;
  while ((match = fence.exec(markdown))) {
    pushProse(parts, markdown.slice(last, match.index));
    const flags = match[2].trim().split(/\s+/);
    // An example's hand-written Respawn code (```js respawn, right after it): not an example of its own; the docs
    // plugin hands it to the example (tools/respawn-code.mjs).
    if (flags.includes('respawn')) { last = fence.lastIndex; continue; }
    const mode = flags.includes('static') ? 'static' : flags.includes('noeditor') ? 'noeditor' : 'live';
    parts.push({ type: 'example', code: match[3], mode });
    last = fence.lastIndex;
  }
  pushProse(parts, markdown.slice(last));
  return parts;
}

/** Prose as parts, a new one at each example title (`### `). */
function pushProse(parts, markdown) {
  markdown.split(/^(?=### )/m).map((piece) => piece.trim()).filter(Boolean).forEach((piece) => {
    parts.push({ type: 'prose', html: html(piece), titled: piece.startsWith('### '), markdown: piece });
  });
}

// A drawing of the docs' own among a part's words (examples/figures.js): a line of its own, `<!-- figure <name> -->`.
const FIGURE = /^<!-- figure ([\w-]+) -->[ \t]*$/m;

/**
 * Prose as the page draws it: its HTML, split where a `<!-- figure <name> -->` line places a drawing. Returns
 * [{ html }] for prose with none (the same HTML as `html` gives), else the HTML before, { figure: name }, the HTML
 * after, and so on (John, 20 Dec 2026, of Button's sizes drawn and measured: "These diagrams are all really
 * educational, can you add them all to the NURVUS docs").
 */
export function proseChunks(markdown) {
  const pieces = (markdown || '').split(new RegExp(FIGURE.source, 'm'));
  return pieces
    .map((piece, i) => (i % 2 ? { figure: piece } : { html: piece.trim() ? html(piece) : '' }))
    .filter((chunk) => chunk.figure || chunk.html);
}

/**
 * A description's first sentence, and the rest: "Dated entries along a line." from Timeline's. The first is the
 * line under a component's name; the rest opens its Usage (John, 13 Dec 2026, round 18: "all I see is words, and I
 * have to scroll to see a first example"). A full stop inside brackets or `code` does not end it.
 */
export function splitLede(text) {
  const t = (text || '').trim();
  let depth = 0; let code = false;
  for (let i = 0; i < t.length; i += 1) {
    const ch = t[i];
    if (ch === '`') code = !code;
    else if (!code && ch === '(') depth += 1;
    else if (!code && ch === ')') depth = Math.max(0, depth - 1);
    else if (!code && depth === 0 && /[.!?]/.test(ch) && (i + 1 === t.length || /\s/.test(t[i + 1]))) {
      return [t.slice(0, i + 1), t.slice(i + 1).trim()];
    }
  }
  return [t, ''];
}

/** Markdown for short texts (component and prop descriptions). */
export const inlineMarkdown = (text) => marked.parseInline(text || '');
export const blockMarkdown = (text) => html(text || '');
