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
    parts.push({ type: 'prose', html: html(piece), titled: piece.startsWith('### ') });
  });
}

/** Markdown for short texts (component and prop descriptions). */
export const inlineMarkdown = (text) => marked.parseInline(text || '');
export const blockMarkdown = (text) => html(text || '');
