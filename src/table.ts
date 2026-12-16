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
