import React from 'react';
import classNames from 'classnames';
import CONSTANT from '../../constants';
import Icon from '../Icon/Icon';
import { useFieldId } from '../../useFieldId';
import { TableSort, tableBarField, tableBarMax, tableBarShare, tableLines, tableMore, tableNextSort, tableOpenLabel, tableSortOf } from '../../table';
import '../Button/Button.scss';
import './Table.scss';

export type { TableSort } from '../../table';

/** A row of data: any object. Its `key` (if any) keys the row; its `children` (if any) are rows under it, behind a button. */
export type TableRow = Record<string, any>;

export interface TableColumn<Row extends TableRow = TableRow>
  extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'title'> {
  /** Which field of each row this column shows. */
  dataKey: string;
  /** Header text. Left out, it is the dataKey. Give '' for a header with no words (a column of actions), and say what it is in `label`. */
  title?: React.ReactNode;
  /** What a header with no words is, for screen readers ("Actions"): read, not drawn. Only used when `title` is ''. */
  label?: string;
  /** Formats a cell: gets the value, the dataKey and the whole row. */
  render?: (value: any, dataKey: string, row: Row) => React.ReactNode;
  /**
   * Its header sorts the rows by it. true compares its values: numbers and dates as such, words A to Z with the figures
   * in them in order, an empty cell last either way round. A function compares two rows your way (as Array's sort).
   */
  sortable?: boolean | ((a: Row, b: Row) => number);
  /** Its order at the first press: ascending (A to Z, lowest, soonest; the default) or descending (newest, highest first). */
  sortFirst?: 'ascending' | 'descending';
  /**
   * A bar under each cell, as long as its row's share of the largest: true measures this column's own value, a dataKey
   * another's (the name's cell with a bar for its requests: bar: 'hits'). The number stays in its own cell.
   */
  bar?: boolean | string;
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
  /** Show this many rows, in the order on show, and a "Show all" button under them for the rest. Every row if you leave it out. */
  limit?: number;
  /** Rows under the rest, in the table's footer (totals, an average): never sorted, and formatted by each column's render too. */
  footer?: Row[];
  /**
   * Its look: 'default' (one rounded frame, a tinted header row) or 'plain' (no frame, no fill and no tinted header,
   * hairlines only, smaller type), for a table inside a card, which is already a frame.
   */
  variant?: 'default' | 'plain';
  /** The table's id; the rows' ids start with it. One is made if you leave it out. */
  id?: string;
  /** Custom class name. */
  className?: string;
}

/**
 * A data table: one rounded frame, a tinted header row with sentence-case
 * labels, hairlines between rows. Columns describe the fields; each can
 * format its cells with `render`. A column that is `sortable` has a header
 * to press: once for its order (an arrow down), again to turn it round (an
 * arrow up), a third time for the rows as given.
 *
 * A row with `children` has a button before its first cell that shows the rows under it (and says so: aria-expanded);
 * they sort with the rest. `limit` shows the first rows and a "Show all" button; `footer` adds rows under them all
 * (totals); a column's `bar` draws a bar under its cells.
 */
export default function Table<Row extends TableRow = TableRow>({ className, columns = [], data = [], sort, onSortChange, limit, footer, variant = 'default', id }: TableProps<Row>) {
  const [own, setOwn] = React.useState<TableSort | null>(null);
  const [all, setAll] = React.useState(false);
  const [open, setOpen] = React.useState<ReadonlySet<string>>(() => new Set());
  const rootId = useFieldId(id, 'table');
  const current = sort === undefined ? own : sort;
  const { lines, total, more } = tableLines(data, columns, current, { limit, all, open });
  const max = tableBarMax(data, columns);
  const first = columns[0]?.dataKey;
  const toggle = (key: string) => setOpen((was) => { const next = new Set(was); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const cells = (row: Row, line?: (typeof lines)[number], subIds?: string) => columns.map((column, j) => {
    // title, render, the sort and the bar describe the column; they are not <td> attributes.
    const { dataKey, render, title, label, sortable, sortFirst, bar, ...props } = column;
    const value = row[dataKey];
    const field = tableBarField(column);
    const opener = j === 0 && line && !line.child && line.count > 0 ? (
      <button
        type="button"
        className="table-open"
        aria-expanded={ line.open }
        aria-controls={ subIds }
        aria-label={ tableOpenLabel(row, first, line.count) }
        onClick={ () => toggle(line.key) }
      >
        <span className="table-open-wings" aria-hidden="true" />
      </button>
    ) : null;
    return (
      <td key={ dataKey || j } { ...props }>
        { opener }
        { render ? render(value, dataKey, row) : value }
        { field && line ? <span className="table-bar" aria-hidden="true" style={ { '--table-bar-share': String(tableBarShare(row, field, max)) } as React.CSSProperties } /> : null }
      </td>
    );
  });
  const press = (dataKey: string) => {
    const next = tableNextSort(current, dataKey);
    if (sort === undefined) setOwn(next);
    onSortChange?.(next);
  };

  return (
    <table className={ classNames(className, 'table', CONSTANT.CLASS_PREFIX) } id={ id } data-variant={ variant === 'plain' ? 'plain' : undefined }>
      <thead>
        <tr>
          { columns.map((column, i) => {
            // render formats cells; passing it on to <th> made React warn. sortable and sortFirst are the table's.
            const { dataKey, title, label, render, sortable, sortFirst, bar, ...props } = column;
            // A title left out is the dataKey; one given as '' is a header with no words, named by its label.
            const words = title === undefined ? dataKey : title === '' && label ? <span className="table-unseen">{ label }</span> : title;
            if (!sortable) return <th key={ dataKey || i } { ...props }>{ words }</th>;
            const way = tableSortOf(column, current);
            return (
              <th key={ dataKey || i } { ...props } aria-sort={ way } data-sortable>
                <button type="button" className="table-sort" onClick={ () => press(dataKey) }>
                  { words }
                  <span className="table-sort-mark" aria-hidden="true">
                    <Icon name={ !way ? 'chevron-up-down' : current?.reverse ? 'arrow-up' : 'arrow-down' } size={ 16 } />
                  </span>
                </button>
              </th>
            );
          }) }
        </tr>
      </thead>
      <tbody id={ more || lines.some((l) => l.count) ? `${rootId}-rows` : undefined }>
        { lines.map((line, i) => {
          const subIds = line.count ? lines.filter((l) => l.child && l.key.startsWith(`${line.key}.`)).map((l) => `${rootId}-r${l.key}`).join(' ') : undefined;
          return (
            <tr
              key={ line.key }
              id={ line.child ? `${rootId}-r${line.key}` : undefined }
              data-even={ i % 2 === 0 }
              data-child={ line.child ? '' : undefined }
              data-opens={ line.count ? '' : undefined }
              hidden={ line.hidden || undefined }
            >
              { cells(line.row, line, subIds) }
            </tr>
          );
        }) }
      </tbody>
      { more || (footer && footer.length) ? (
        <tfoot>
          { more ? (
            <tr className="table-more-row">
              <td colSpan={ columns.length }>
                <button
                  type="button"
                  className="table-more button nurvus"
                  data-size="small"
                  data-type="ghost"
                  data-flush=""
                  aria-expanded={ all }
                  aria-controls={ `${rootId}-rows` }
                  onClick={ () => setAll((was) => !was) }
                >
                  { tableMore(total, all) }
                </button>
              </td>
            </tr>
          ) : null }
          { (footer || []).map((row, i) => <tr key={ `f${i}` } data-footer="">{ cells(row) }</tr>) }
        </tfoot>
      ) : null }
    </table>
  );
}
