// COPIED by native/build.mjs from NURVUS's src/table.ts, as it is. Do not edit: change src/table.ts, then `npm run copy` in native/.
// Table's sorting (15 Dec 2026, John, of FieldRun's runs due on a day: "make sure this table also has sort
// controls"): FieldRun's Runs table header (RunsTable's HeaderCell), as plain functions, so the React and the Respawn
// Table sort the one way. A header pressed sorts by its column; pressed again, it turns round; a third time, the rows
// go back to the order they were given in.

/** The sort on show: the column's dataKey, and whether its first order is turned round. */
export interface TableSort {
  dataKey: string;
  reverse: boolean;
}

/** What a column says about sorting (TableColumn's sortable and sortFirst). */
export interface TableSortColumn<Row> {
  dataKey: string;
  sortable?: boolean | ((a: Row, b: Row) => number);
  sortFirst?: 'ascending' | 'descending';
}

/** A header pressed: its column in its first order; pressed again, turned round; a third time, none (the order given). */
export function tableNextSort(sort: TableSort | null | undefined, dataKey: string): TableSort | null {
  if (!sort || sort.dataKey !== dataKey) return { dataKey, reverse: false };
  if (!sort.reverse) return { dataKey, reverse: true };
  return null;
}

const blank = (value: unknown) => value === null || value === undefined || value === '';

/**
 * Two cells in order: numbers and dates as such; anything else as words, A to Z whatever their case, with the figures
 * in them in order ("Sign 2" before "Sign 10").
 */
export function tableCompare(x: unknown, y: unknown): number {
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  if (x instanceof Date && y instanceof Date) return x.getTime() - y.getTime();
  return String(x).localeCompare(String(y), undefined, { sensitivity: 'base', numeric: true });
}

/** How a column is sorted, as aria-sort says it, or undefined when it is not the column sorted (or it does not sort). */
export function tableSortOf<Row>(column: TableSortColumn<Row>, sort: TableSort | null | undefined): 'ascending' | 'descending' | undefined {
  if (!column.sortable || !sort || sort.dataKey !== column.dataKey) return undefined;
  const descending = (column.sortFirst === 'descending') !== sort.reverse;
  return descending ? 'descending' : 'ascending';
}

/**
 * The rows in the sorted column's order, or as given with no sort (or a sort by a column that does not sort). Ties keep
 * the order given. With sortable: true an empty cell goes last either way round; a compare function of your own decides
 * that itself.
 */
export function tableSorted<Row extends Record<string, any>>(data: Row[], columns: TableSortColumn<Row>[], sort: TableSort | null | undefined): Row[] {
  const column = sort ? columns.find((c) => c.dataKey === sort.dataKey) : undefined;
  const way = column && sort ? tableSortOf(column, sort) : undefined;
  if (!column || !way) return data;
  const sign = way === 'descending' ? -1 : 1;
  const own = typeof column.sortable === 'function' ? column.sortable : null;
  return data
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      let order: number;
      if (own) {
        order = sign * own(a.row, b.row);
      } else {
        const x = a.row[column.dataKey];
        const y = b.row[column.dataKey];
        order = blank(x) || blank(y) ? Number(blank(x)) - Number(blank(y)) : sign * tableCompare(x, y);
      }
      return order || a.i - b.i;
    })
    .map(({ row }) => row);
}

// Rows that open, "Show all", bars and a footer (17 Dec 2026, John: "add all of these"; a trial page built from
// NURVUS parts needed them): a row's own rows (a browser's versions)
// under it behind a button; the first `limit` rows, then every row behind "Show all"; a bar under a cell, as long as
// its row's share of the largest; and rows in a footer (totals).

/** A row's own rows: its `children`, an array, or none. */
export const tableChildren = <Row extends Record<string, any>>(row: Row): Row[] => (Array.isArray(row.children) ? row.children : []);

/** One row on show, as both versions draw it. */
export interface TableLine<Row> {
  row: Row;
  /** Its key: the row's own \`key\`, or its place in the data ("3"); a row under it adds its place ("3.1"). */
  key: string;
  /** True for a row under another. */
  child: boolean;
  /** True for a row under one that is shut. */
  hidden: boolean;
  /** How many rows it has under it (0 for none, and for a row under another). */
  count: number;
  /** True when its own rows show. */
  open: boolean;
}

/**
 * The rows to draw, in order: the sorted rows (the first `limit` of them unless `all`), each followed by its own rows,
 * sorted the same way and hidden unless its key is in `open`. `total` is how many rows there are, `more` whether some
 * are folded away (or would be, once shown, so the button stays to fold them again).
 */
export function tableLines<Row extends Record<string, any>>(
  data: Row[],
  columns: TableSortColumn<Row>[],
  sort: TableSort | null | undefined,
  { limit, all = false, open }: { limit?: number; all?: boolean; open?: ReadonlySet<string> } = {},
): { lines: TableLine<Row>[]; total: number; more: boolean } {
  const keys = new Map<Row, string>();
  data.forEach((row, i) => keys.set(row, row.key !== undefined && row.key !== null ? String(row.key) : String(i)));
  const sorted = tableSorted(data, columns, sort);
  const cap = limit && limit > 0 ? Math.floor(limit) : 0;
  const shown = cap && !all ? sorted.slice(0, cap) : sorted;
  const lines: TableLine<Row>[] = [];
  shown.forEach((row) => {
    const key = keys.get(row) as string;
    const under = tableChildren(row);
    const isOpen = !!open && open.has(key);
    lines.push({ row, key, child: false, hidden: false, count: under.length, open: isOpen });
    const subKeys = new Map<Row, string>();
    under.forEach((sub, j) => subKeys.set(sub, `${key}.${sub.key !== undefined && sub.key !== null ? String(sub.key) : j}`));
    tableSorted(under, columns, sort).forEach((sub) => {
      lines.push({ row: sub, key: subKeys.get(sub) as string, child: true, hidden: !isOpen, count: 0, open: false });
    });
  });
  return { lines, total: data.length, more: cap > 0 && data.length > cap };
}

/** A column's bar measures this field: its own (bar: true) or another column's (bar: 'hits'); null for no bar. */
export const tableBarField = (column: { dataKey: string; bar?: boolean | string }): string | null => (
  column.bar === true ? column.dataKey : typeof column.bar === 'string' && column.bar ? column.bar : null
);

/** The largest value of each field a bar measures, over every row and the rows under them. */
export function tableBarMax<Row extends Record<string, any>>(data: Row[], columns: { dataKey: string; bar?: boolean | string }[]): Record<string, number> {
  const max: Record<string, number> = {};
  const fields = columns.map(tableBarField).filter((f): f is string => !!f);
  const look = (rows: Row[]) => rows.forEach((row) => {
    fields.forEach((f) => { const v = Number(row[f]); if (Number.isFinite(v) && v > (max[f] || 0)) max[f] = v; });
    look(tableChildren(row));
  });
  look(data);
  return max;
}

/** A bar's length for a row, as a share of the largest (0 to 1, four places). */
export const tableBarShare = (row: Record<string, any>, field: string, max: Record<string, number>): number => {
  const v = Number(row[field]);
  return max[field] > 0 && Number.isFinite(v) && v > 0 ? Math.round((v / max[field]) * 10000) / 10000 : 0;
};

/** The open button's words: the rows under a row, named by its first cell when that is words. */
export const tableOpenLabel = (row: Record<string, any>, first: string, count: number): string => {
  const name = row[first];
  return typeof name === 'string' || typeof name === 'number' ? `The ${count} under ${name}` : `The ${count} rows under this one`;
};

/** "Show all 23", or "Show fewer" once every row shows (BarList's words). */
export const tableMore = (total: number, all: boolean): string => (all ? 'Show fewer' : `Show all ${total}`);
