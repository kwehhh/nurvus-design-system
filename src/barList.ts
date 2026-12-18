// BarList's rules, shared by the React and the Respawn BarList (no React here): the order, each bar's share of the
// longest, the number at its tip and its words, and how many show before "Show all".
//
// From johnyagiz.dev's private stats page ("Where they came from", "What they read", "Countries"), after ColumnChart
// (John, 17 Dec 2026: "yes to all"). The chart rules it keeps: one series in one colour (the accent), so no legend; bars
// square at the start and 4 round at the tip, thin, with their number written at the tip, so every value is text and
// nothing needs a tooltip or a table; the largest first unless the order means something (the page's own order).

/** One bar: its name, its value (0 or more), and if you like a link for the name, a short badge before it and a small tag after it. */
export interface BarListDatum {
  /** The name, beside its bar ("www.google.com"). */
  label: string;
  /** How many: the bar is this long, and the number is written at its tip. */
  value: number;
  /** A stable key when two names could be the same (the label if you leave it out). */
  key?: string;
  /** Makes the name a link (to the page it names). */
  href?: string;
  /** A few words in a small Tag after the name ("your tag"). */
  tag?: string;
  /**
   * A short code in a small Tag before the name (17 Dec 2026, from johnyagiz.dev's stats page: a continent, "EU", before
   * a country): the same width for every row when the codes are the same length, so the names line up after them.
   */
  badge?: string;
}

/** The order of the bars: 'value', the largest first (two the same keep their order), or 'none', as given. */
export type BarListSort = 'value' | 'none';

/** One bar as both versions draw it. */
export interface BarListRow {
  key: string;
  label: string;
  value: number;
  /** Its length, a share of the longest a bar can be (0 to 1, four places). */
  share: number;
  /** The number at the tip, as `format` writes it ("1,204", "42%"). */
  text: string;
  /** What a screen reader reads for the number, as `valueLabel` says it ("12 visits"); the same as `text` without one. */
  say: string;
  href?: string;
  tag?: string;
  badge?: string;
  /** True for a row past `limit` while the list is folded: drawn, but hidden until "Show all". */
  folded: boolean;
}

export interface BarListModel {
  rows: BarListRow[];
  /** How many rows are past `limit` (0 when every row shows, or there is no limit). */
  extra: number;
  /** How wide the longest number is, in ch: the room kept at the end of every bar's line for its number. */
  gutter: number;
  /** True when the order is the values' (an `ol`, ranked); false for the order as given (a `ul`). */
  ranked: boolean;
}

export interface BarListOptions {
  data: BarListDatum[];
  lang: string;
  format?: (value: number) => string;
  valueLabel?: (value: number) => string;
  max?: number;
  sort?: BarListSort;
  limit?: number;
  open?: boolean;
}

/** The rows, in order, with their shares, numbers and words; the ones past `limit` folded unless `open`. */
export function barListModel({ data, lang, format, valueLabel, max, sort = 'value', limit, open = false }: BarListOptions): BarListModel {
  const ranked = sort !== 'none';
  const order = data.map((d, i) => ({ d, i }));
  if (ranked) order.sort((a, b) => (b.d.value - a.d.value) || (a.i - b.i));
  const largest = data.reduce((m, d) => Math.max(m, d.value), 0);
  const top = max !== undefined && max > 0 ? max : largest;
  const cap = limit && limit > 0 && limit < data.length ? limit : data.length;
  const write = (v: number) => (format ? format(v) : v.toLocaleString(lang));
  const rows = order.map(({ d }, at) => {
    const text = write(d.value);
    const share = top > 0 ? Math.min(1, Math.max(0, d.value / top)) : 0;
    return {
      key: d.key ?? d.label,
      label: d.label,
      value: d.value,
      share: Math.round(share * 10000) / 10000,
      text,
      say: valueLabel ? valueLabel(d.value) : text,
      href: d.href,
      tag: d.tag,
      badge: d.badge,
      folded: !open && at >= cap,
    };
  });
  const gutter = Math.max(1, ...rows.map((r) => r.text.length));
  return { rows, extra: data.length - cap, gutter, ranked };
}

/** The words on the button under a folded list: "Show all 23", or, open, "Show fewer". */
export const barListMore = (total: number, open: boolean): string => (open ? 'Show fewer' : `Show all ${total}`);
