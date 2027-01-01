import metrics from './components/Breadcrumb/metrics.json';

/** Breadcrumb's numbers (src/components/Breadcrumb/metrics.json): the one copy the stylesheet and React Native read too. */
export const BREADCRUMB = metrics;

/** How many steps can fold into More: every one but the first (the way out to the top) and the last (where you are). */
export function breadcrumbCanFold(count: number): number {
  return Math.max(0, count - 2);
}

/**
 * The steps that are in More when `folded` of them are: the middle ones nearest the start, in order. The ones
 * nearest where you are stay on the row longest, since they are the likeliest next step back.
 */
export function breadcrumbMore<T>(items: T[], folded: number): T[] {
  const most = breadcrumbCanFold(items.length);
  return items.slice(1, 1 + Math.min(most, Math.max(0, Math.floor(folded))));
}

/**
 * How many middle steps must fold so the row fits `room`: the fewest. `widths` are the steps' own widths in order
 * (each with its separator), `more` the More step's. -1 when even all of them folded do not fit: the first and the
 * current step then give up width too.
 */
export function breadcrumbFold(widths: number[], more: number, room: number): number {
  const most = breadcrumbCanFold(widths.length);
  const all = widths.reduce((a, b) => a + b, 0);
  let gone = 0;
  for (let folded = 0; folded <= most; folded += 1) {
    if (folded > 0) gone += widths[folded];
    if (all - gone + (folded > 0 ? more : 0) <= room + 0.5) return folded;
  }
  return -1;
}
