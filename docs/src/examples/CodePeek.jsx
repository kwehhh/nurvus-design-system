import React from 'react';
import { javascript } from '@codemirror/lang-javascript';
import { highlightTree, tagHighlighter, tags as t } from '@lezer/highlight';

// The same colours as the editor's (CodeEditor.jsx), as class names: styles.scss has the rule for each.
const colours = tagHighlighter([
  { tag: t.comment, class: 'dx-tok-comment' },
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.definitionKeyword, t.operatorKeyword], class: 'dx-tok-keyword' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.typeName, t.className], class: 'dx-tok-function' },
  { tag: [t.tagName, t.angleBracket], class: 'dx-tok-tag' },
  { tag: [t.attributeName, t.propertyName], class: 'dx-tok-attr' },
  { tag: [t.string, t.special(t.string), t.attributeValue], class: 'dx-tok-string' },
  { tag: [t.number, t.bool, t.null, t.atom], class: 'dx-tok-number' },
  { tag: [t.punctuation, t.bracket, t.operator, t.separator], class: 'dx-tok-mark' },
]);
const parser = javascript({ jsx: true }).language.parser;

/**
 * The first lines of an example's code, coloured as the editor colours them, as plain text: nothing to focus, type in
 * or select, and no editor made for a page's every example. The editor itself is made when the code is asked for.
 */
export default function CodePeek({ code, lines = 6 }) {
  const rows = React.useMemo(() => {
    const text = code.split('\n').slice(0, lines).join('\n');
    const parts = []; let at = 0;
    highlightTree(parser.parse(text), colours, (from, to, cls) => { if (from > at) parts.push([text.slice(at, from), '']); parts.push([text.slice(from, to), cls]); at = to; });
    if (at < text.length) parts.push([text.slice(at), '']);
    const out = [[]];
    parts.forEach(([s, cls]) => s.split('\n').forEach((piece, i) => { if (i) out.push([]); if (piece) out[out.length - 1].push([piece, cls]); }));
    return out;
  }, [code, lines]);
  return (
    <div className="dx-peek-code" aria-hidden="true">
      { rows.map((row, i) => (
        // eslint-disable-next-line react/no-array-index-key -- lines of one text, never reordered
        <div className="dx-peek-line" key={ i }><span className="dx-peek-number">{ i + 1 }</span><span className="dx-peek-text">{ row.map(([s, cls], k) => (cls ? <span key={ k } className={ cls }>{ s }</span> : s)) }</span></div>
      )) }
    </div>
  );
}
