import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { TableSort, tableNextSort, tableSortOf, tableSorted } from '../../table';
import './Table.scss';

export type { TableSort } from '../../table';

/** A row of data: any object. Its `key` (if any) keys the row. */
export type TableRow = Record<string, any>;

export interface TableColumn<Row extends TableRow = TableRow>
  extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'title'> {
  /** Which field of each row this column shows. */
  dataKey: string;
  /** Header text. Defaults to the dataKey. */
  title?: React.ReactNode;
  /** Formats a cell: gets the value, the dataKey and the whole row. */
  render?: (value: any, dataKey: string, row: Row) => React.ReactNode;
  /**
   * Its header sorts the rows by it. true compares its values: numbers and dates as such, words A to Z with the figures
   * in them in order, an empty cell last either way round. A function compares two rows your way (as Array's sort).
   */
  sortable?: boolean | ((a: Row, b: Row) => number);
  /** Its order at the first press: ascending (A to Z, lowest, soonest; the default) or descending (newest, highest first). */
  sortFirst?: 'ascending' | 'descending';
}

export interface TableProps<Row extends TableRow = TableRow> {
  /** The columns, in order. Any other column prop (e.g. style) goes on its `<th>` and `<td>`s. */
  columns: TableColumn<Row>[];
  /** The rows, in order: the order the table shows until a header is pressed, and goes back to. */
  data: Row[];
  /** The sort on show: a column's dataKey and whether it is turned round, or null for the order given. Leave it out to let the table keep its own. */
  sort?: TableSort | null;
  /** Called with the next sort when a header is pressed: its column, then turned round, then null (the order given). */
  onSortChange?: (sort: TableSort | null) => void;
  /** Custom class name. */
  className?: string;
}

/**
 * A data table: one rounded frame, a tinted header row with sentence-case
 * labels, hairlines between rows. Columns describe the fields; each can
 * format its cells with `render`. A column that is `sortable` has a header
 * to press: once for its order (an arrow down), again to turn it round (an
 * arrow up), a third time for the rows as given.
 */
export default function Table<Row extends TableRow = TableRow>({ className, columns = [], data = [], sort, onSortChange }: TableProps<Row>) {
  const [own, setOwn] = React.useState<TableSort | null>(null);
  const current = sort === undefined ? own : sort;
  const rows = tableSorted(data, columns, current);
  const press = (dataKey: string) => {
    const next = tableNextSort(current, dataKey);
    if (sort === undefined) setOwn(next);
    onSortChange?.(next);
  };

  return (
    <table className={ classNames(className, 'table', CONSTANT.CLASS_PREFIX) }>
      <thead>
        <tr>
          { columns.map((column, i) => {
            // render formats cells; passing it on to <th> made React warn. sortable and sortFirst are the table's.
            const { dataKey, title, render, sortable, sortFirst, ...props } = column;
            if (!sortable) return <th key={ dataKey || i } { ...props }>{ title || dataKey }</th>;
            const way = tableSortOf(column, current);
            return (
              <th key={ dataKey || i } { ...props } aria-sort={ way } data-sortable>
                <button type="button" className="table-sort" onClick={ () => press(dataKey) }>
                  { title || dataKey }
                  <span className="table-sort-mark" aria-hidden="true">
                    <Icon name={ !way ? 'chevron-up-down' : current?.reverse ? 'arrow-up' : 'arrow-down' } size={ 16 } />
                  </span>
                </button>
              </th>
            );
          }) }
        </tr>
      </thead>
      <tbody>
        { rows.map((row, i) => (
          <tr key={ row.key || i } data-even={ i % 2 === 0 }>
            { columns.map((column, j) => {
              // title, render and the sort describe the column; they are not <td> attributes.
              const { dataKey, render, title, sortable, sortFirst, ...props } = column;
              const value = row[dataKey];
              return <td key={ dataKey || j } { ...props }>{ render ? render(value, dataKey, row) : value }</td>;
            }) }
          </tr>
        )) }
      </tbody>
    </table>
  );
}
