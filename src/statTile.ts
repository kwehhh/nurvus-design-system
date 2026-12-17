// StatTile's rules, shared by the React and the Respawn StatTile (no React here): the number written out, and the line
// that compares it with the period before (▲ 12% vs the 30 days before · 34 then).
//
// From johnyagiz.dev's private stats page (People, Visits, Typical time on the page, Read to the end), after BarList
// (John, 17 Dec 2026: "YES do all this"). The chart rules it keeps (the dataviz stat tile): a label in sentence case with
// no colon, the value in the same sans as the page, semibold, with its digits as the font draws them (tabular figures
// only in columns); one hero number per view at the most; the change signed, against a named period, its colour the
// direction times whether up is good, and never colour alone: an arrow shape and words say it too.

/** Whether up is good news (visitors), bad news (errors), or neither (the colour stays the text's). */
export type StatTileUpIs = 'good' | 'bad' | 'neutral';

/** Which way the number went, for the arrow and its colour. */
export type StatTileDirection = 'up' | 'down' | 'same';

/** The change line as both versions draw it. */
export interface StatTileChange {
  /** The arrow, or none when nothing changed or there is nothing to compare with. */
  direction: StatTileDirection | null;
  /** The arrow's colour: 'good', 'bad', or 'neutral' (the text's). */
  tone: 'good' | 'bad' | 'neutral';
  /** What the eye reads after the arrow: "12% vs the 30 days before". */
  text: string;
  /** What a screen reader hears in place of the arrow and that text: "Up 12% vs the 30 days before". */
  say: string;
  /** The muted end: " · 34 then", or empty. */
  then: string;
}

/** The value as the page writes it: a number in the reader's language (or your format), a string as given. */
export function statTileValue(value: number | string, lang: string, format?: (value: number) => string): string {
  if (typeof value === 'string') return value;
  return format ? format(value) : new Intl.NumberFormat(lang).format(value);
}

/**
 * The change line. `previous` undefined: no line. `previous` null: the period before is not known (the logs start
 * later), so the line says `noPrevious`. A number: ▲ or ▼ and the change in percent, rounded, against `compare`
 * ("the 30 days before"); the same, or up from none, in words; then the number it was, muted.
 */
export function statTileChange({
  value, previous, compare, noPrevious, upIs, lang, format,
}: {
  value: number | string;
  previous?: number | null;
  compare: string;
  noPrevious: string;
  upIs: StatTileUpIs;
  lang: string;
  format?: (value: number) => string;
}): StatTileChange | null {
  if (previous === undefined || typeof value !== 'number') return null;
  if (previous === null) return { direction: null, tone: 'neutral', text: noPrevious, say: noPrevious, then: '' };
  const then = ` · ${statTileValue(previous, lang, format)} then`;
  if (value === previous) {
    const text = value === 0 ? `None, as in ${compare}` : `The same as ${compare}`;
    return { direction: 'same', tone: 'neutral', text, say: text, then: value === 0 ? '' : then };
  }
  const direction: StatTileDirection = value > previous ? 'up' : 'down';
  const tone = upIs === 'neutral' ? 'neutral' : (direction === 'up') === (upIs === 'good') ? 'good' : 'bad';
  if (previous === 0) return { direction, tone, text: `Up from none in ${compare}`, say: `Up from none in ${compare}`, then: '' };
  const pct = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 }).format(Math.round((Math.abs(value - previous) / Math.abs(previous)) * 100));
  const text = `${pct}% vs ${compare}`;
  return { direction, tone, text, say: `${direction === 'up' ? 'Up' : 'Down'} ${text}`, then };
}
