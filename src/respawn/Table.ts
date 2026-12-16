import classNames from 'classnames';
import CONSTANT from '../constants';
import { TableSort, tableNextSort, tableSortOf, tableSorted } from '../table';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Table/Table.scss';

export type { TableSort } from '../table';

/** A row of data: any object. */
export type TableRow = Record<string, any>;

export interface TableColumn<Row extends TableRow = TableRow> extends ElementProps {
  /** Which field of each row this column shows. */
  dataKey: string;
  /** Header text. Defaults to the dataKey. */
  title?: Child;
  /** Formats a cell: gets the value, the dataKey and the whole row. Returns text, an element or spawn props. */
  render?: (value: any, dataKey: string, row: Row) => Child;
  /** Its header sorts the rows by it: true compares its values (an empty cell last); a function compares two rows your way. */
  sortable?: boolean | ((a: Row, b: Row) => number);
  /** Its order at the first press: ascending (the default) or descending (newest, highest first). */
  sortFirst?: 'ascending' | 'descending';
}

export interface TableProps<Row extends TableRow = TableRow> {
  /** The columns, in order. Any other column prop (e.g. style) goes on its `<th>` and `<td>`s. */
  columns: TableColumn<Row>[];
  /** The rows, in order: the order the table shows until a header is pressed, and goes back to. */
  data: Row[];
  /** The sort on show, or null for the order given. The table keeps it here as its headers are pressed. */
  sort?: TableSort | null;
  /** Called with the next sort when a header is pressed: its column, then turned round, then null (the order given). */
  onSortChange?: (sort: TableSort | null) => void;
  /** Custom class name. */
  className?: string;
}

type Root<Row extends TableRow> = NurvusElement<HTMLTableElement, TableProps<Row>>;

/**
 * A data table. Columns describe the fields; each can format its cells with `render`. A sortable column's header is a
 * button: a press rebuilds the table in place with the next sort (kept in `sort`), and the focus stays on that header.
 */
export default function Table<Row extends TableRow = TableRow>(props: TableProps<Row>): Root<Row> {
  return updatable(({ className, columns = [], data = [], sort, onSortChange }: TableProps<Row>) => {
    const press = (event: Event, dataKey: string, at: number) => {
      const button = event.currentTarget as HTMLElement;
      const held = document.activeElement === button;
      const next = tableNextSort(sort, dataKey);
      const root = button.closest('table') as Root<Row>;
      const rebuilt = root.update({ sort: next });
      if (held) rebuilt.querySelectorAll('thead th')[at]?.querySelector<HTMLElement>('.table-sort')?.focus();
      onSortChange?.(next);
    };

    return spawn<HTMLTableElement>({
      tag: 'table',
      className: classNames(className, 'table', CONSTANT.CLASS_PREFIX),
      children: [
        spawn({
          tag: 'thead',
          children: spawn({
            tag: 'tr',
            children: columns.map((column, i) => {
              const { dataKey, title, render, sortable, sortFirst, ...cell } = column;
              if (!sortable) return spawn({ ...cell, tag: 'th', children: title || dataKey });
              const way = tableSortOf(column, sort);
              return spawn({
                ...cell,
                tag: 'th',
                'aria-sort': way,
                'data-sortable': true,
                children: {
                  tag: 'button',
                  type: 'button',
                  className: 'table-sort',
                  onClick: (event: Event) => press(event, dataKey, i),
                  children: [
                    title || dataKey,
                    { tag: 'span', className: 'table-sort-mark', 'aria-hidden': 'true', children: Icon({ name: !way ? 'chevron-up-down' : sort?.reverse ? 'arrow-up' : 'arrow-down', size: 16 }) },
                  ],
                },
              });
            }),
          }),
        }),
        spawn({
          tag: 'tbody',
          children: tableSorted(data, columns, sort).map((row, i) => spawn({
            tag: 'tr',
            'data-even': i % 2 === 0,
            children: columns.map(({ dataKey, render, title, sortable, sortFirst, ...cell }) => {
              const value = row[dataKey];
              return spawn({ ...cell, tag: 'td', children: render ? render(value, dataKey, row) : value });
            }),
          })),
        }),
      ],
    });
  }, props);
}
