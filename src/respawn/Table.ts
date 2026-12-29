import classNames from 'classnames';
import CONSTANT from '../constants';
import { fieldId } from '../fieldId';
import { TableSort, tableBarField, tableBarMax, tableBarShare, tableLines, tableMore, tableNextSort, tableOpenLabel, tableSortOf } from '../table';
import '../components/Button/Button.scss';
import Icon from './Icon';
import { spawn, Child, ElementProps } from './spawn';
import { updatable, NurvusElement } from './update';
import '../components/Table/Table.scss';

export type { TableSort } from '../table';

/** A row of data: any object. Its `children` (if any) are rows under it, behind a button. */
export type TableRow = Record<string, any>;

export interface TableColumn<Row extends TableRow = TableRow> extends ElementProps {
  /** Which field of each row this column shows. */
  dataKey: string;
  /** Header text. Left out, it is the dataKey. Give '' for a header with no words (a column of actions), and say what it is in `label`. */
  title?: Child;
  /** What a header with no words is, for screen readers ("Actions"): read, not drawn. Only used when `title` is ''. */
  label?: string;
  /** Formats a cell: gets the value, the dataKey and the whole row. Returns text, an element or spawn props. */
  render?: (value: any, dataKey: string, row: Row) => Child;
  /** Its header sorts the rows by it: true compares its values (an empty cell last); a function compares two rows your way. */
  sortable?: boolean | ((a: Row, b: Row) => number);
  /** Its order at the first press: ascending (the default) or descending (newest, highest first). */
  sortFirst?: 'ascending' | 'descending';
  /** A bar under each cell, as long as its row's share of the largest: true for this column's value, a dataKey for another's. */
  bar?: boolean | string;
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
  /** Show this many rows, and a "Show all" button under them for the rest. */
  limit?: number;
  /** Every row shows (past `limit`). The table keeps it here as "Show all" is pressed. */
  all?: boolean;
  /** The keys of the rows whose own rows show. The table keeps them here as their buttons are pressed. */
  open?: string[];
  /** Rows under the rest, in the footer (totals): never sorted, formatted by each column's render too. */
  footer?: Row[];
  /**
   * Its look: 'default' (one rounded frame, a tinted header row) or 'plain' (no frame, no fill and no tinted header,
   * hairlines only, smaller type), for a table inside a card, which is already a frame.
   */
  variant?: 'default' | 'plain';
  /** The table's id; the rows' ids start with it. */
  id?: string;
  /** Custom class name. */
  className?: string;
}

type Root<Row extends TableRow> = NurvusElement<HTMLTableElement, TableProps<Row>>;

/**
 * A data table. Columns describe the fields; each can format its cells with `render`. A sortable column's header is a
 * button: a press rebuilds the table in place with the next sort (kept in `sort`), and the focus stays on that header.
 */
export default function Table<Row extends TableRow = TableRow>(props: TableProps<Row>): Root<Row> {
  // The rows' ids start with the table's, kept between builds.
  const rootId = fieldId(props.id, 'table');
  return updatable(({ className, columns = [], data = [], sort, onSortChange, limit, all = false, open = [], footer, variant = 'default', id }: TableProps<Row>) => {
    // A press rebuilds the table in place with the next state (kept in its props), and the focus goes back to the
    // control that was pressed: the nth of its kind (a header, a row's button, "Show all").
    const again = (event: Event, next: Partial<TableProps<Row>>, selector: string) => {
      const button = event.currentTarget as HTMLElement;
      const held = document.activeElement === button;
      const root = button.closest('table') as Root<Row>;
      const at = [...root.querySelectorAll(selector)].indexOf(button);
      const rebuilt = root.update(next);
      if (held) rebuilt.querySelectorAll<HTMLElement>(selector)[at]?.focus();
    };
    const press = (event: Event, dataKey: string) => {
      const next = tableNextSort(sort, dataKey);
      again(event, { sort: next }, '.table-sort');
      onSortChange?.(next);
    };
    const { lines, total, more } = tableLines(data, columns, sort, { limit, all, open: new Set(open) });
    const max = tableBarMax(data, columns);
    const first = columns[0]?.dataKey;
    const cells = (row: Row, line?: (typeof lines)[number], subIds?: string) => columns.map((column, j) => {
      const { dataKey, render, title, label, sortable, sortFirst, bar, ...cell } = column;
      const value = row[dataKey];
      const field = tableBarField(column);
      return spawn({
        ...cell,
        tag: 'td',
        children: [
          j === 0 && line && !line.child && line.count > 0 ? {
            tag: 'button',
            type: 'button',
            className: 'table-open',
            'aria-expanded': String(line.open),
            'aria-controls': subIds,
            'aria-label': tableOpenLabel(row, first, line.count),
            onClick: (event: Event) => again(event, { open: line.open ? open.filter((k) => k !== line.key) : [...open, line.key] }, '.table-open'),
            children: { tag: 'span', className: 'table-open-wings', 'aria-hidden': 'true' },
          } : null,
          render ? render(value, dataKey, row) : value,
          field && line ? { tag: 'span', className: 'table-bar', 'aria-hidden': 'true', style: { '--table-bar-share': String(tableBarShare(row, field, max)) } } : null,
        ],
      });
    });

    return spawn<HTMLTableElement>({
      tag: 'table',
      className: classNames(className, 'table', CONSTANT.CLASS_PREFIX),
      'data-variant': variant === 'plain' ? 'plain' : undefined,
      id,
      children: [
        spawn({
          tag: 'thead',
          children: spawn({
            tag: 'tr',
            children: columns.map((column) => {
              const { dataKey, title, label, render, sortable, sortFirst, bar, ...cell } = column;
              const words: Child = title === undefined ? dataKey : title === '' && label ? { tag: 'span', className: 'table-unseen', children: label } : title;
              if (!sortable) return spawn({ ...cell, tag: 'th', children: words });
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
                  onClick: (event: Event) => press(event, dataKey),
                  children: [
                    words,
                    { tag: 'span', className: 'table-sort-mark', 'aria-hidden': 'true', children: Icon({ name: !way ? 'chevron-up-down' : sort?.reverse ? 'arrow-up' : 'arrow-down', size: 16 }) },
                  ],
                },
              });
            }),
          }),
        }),
        spawn({
          tag: 'tbody',
          id: more || lines.some((l) => l.count) ? `${rootId}-rows` : undefined,
          children: lines.map((line, i) => {
            const subIds = line.count ? lines.filter((l) => l.child && l.key.startsWith(`${line.key}.`)).map((l) => `${rootId}-r${l.key}`).join(' ') : undefined;
            return spawn({
              tag: 'tr',
              id: line.child ? `${rootId}-r${line.key}` : undefined,
              'data-even': i % 2 === 0,
              'data-child': line.child ? '' : undefined,
              'data-opens': line.count ? '' : undefined,
              hidden: line.hidden || undefined,
              children: cells(line.row, line, subIds),
            });
          }),
        }),
        more || (footer && footer.length) ? spawn({
          tag: 'tfoot',
          children: [
            more ? {
              tag: 'tr',
              className: 'table-more-row',
              children: {
                tag: 'td',
                colspan: String(columns.length),
                children: {
                  tag: 'button',
                  type: 'button',
                  className: 'table-more button nurvus',
                  'data-size': 'small',
                  'data-type': 'ghost',
                  'data-flush': '',
                  'aria-expanded': String(all),
                  'aria-controls': `${rootId}-rows`,
                  onClick: (event: Event) => again(event, { all: !all }, '.table-more'),
                  children: tableMore(total, all),
                },
              },
            } : null,
            ...(footer || []).map((row) => ({ tag: 'tr', 'data-footer': '', children: cells(row) })),
          ],
        }) : null,
      ],
    });
  }, props);
}
