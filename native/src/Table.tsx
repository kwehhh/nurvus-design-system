import React from 'react';
import { Platform, Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import { Pressable } from './Reach';
import Button from './Button';
import Icon from './Icon';
import Wings from './Wings';
import { tableBarField, tableBarMax, tableBarShare, tableLines, tableMore, tableNextSort, tableOpenLabel, tableSortOf, type TableSort } from './shared/table';
import { InheritContext, corner, face, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type { TableSort } from './shared/table';

/** A row of data: any object. Its `key` (if any) keys the row; its `children` (if any) are rows under it, behind a button. */
export type TableRow = Record<string, any>;

export interface TableColumn<Row extends TableRow = TableRow> {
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
  /**
   * React Native styles for the column's header and its cells: how wide it is ({ width: 96 }), or its share of the
   * room ({ flex: 2 }). Columns share the room equally if you leave it out: React Native has no table that sizes its
   * columns by what is in them.
   */
  style?: StyleProp<ViewStyle>;
}

export interface TableProps<Row extends TableRow = TableRow> extends Omit<ViewProps, 'children' | 'style' | 'id'> {
  /** The columns, in order. A column's `style` goes on its header and its cells. */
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
  /** React Native styles for the table's frame, after NURVUS's (an app's own margin, say). */
  style?: StyleProp<ViewStyle>;
}

const words = (node: React.ReactNode): node is string | number => typeof node === 'string' || typeof node === 'number';

// Table.scss: one hairline frame with corners of 12 on the page colour; words 14/20. A cell: 12 at its sides, 8 above
// and below, a hairline under it (none under the last row), held at 40 with its hairline counted inside, its words
// centred in it; a row whose words wrap grows by whole lines. The header on the surface colour, muted, at 600. A
// column that sorts: its header is a button as large as its cell, its words then a 16 mark 4 after them (an arrow
// down, or up turned round, with the words in the text colour, for the column sorted; a faint up-and-down under the
// pointer or a keyboard's focus for the others); the focus ring inside the cell. A row that opens: a 24 button before
// its first words (4 after it, corners 4), its chevron the wings (Wings.tsx: ⌄, and ⌃ while open); the rows under it muted, starting past
// the button. A bar: 4 tall, 6 under the words, as long as its row's share, in chart-single, its end rounded 2.
// "Show all": a small ghost Button in a row of its own (4 above and below), its words in line with the column's. The
// footer's rows on the surface colour at 600, a hairline over each.
/**
 * A data table: one rounded frame, a tinted header row with sentence-case labels, hairlines between rows. Columns
 * describe the fields; each can format its cells with `render`. A column that is `sortable` has a header to press:
 * once for its order (an arrow down), again to turn it round (an arrow up), a third time for the rows as given. A
 * row with `children` has a button before its first cell that shows the rows under it; `limit` shows the first rows
 * and a "Show all" button; `footer` adds rows under them all (totals); a column's `bar` draws a bar under its cells.
 * Its columns share the room equally, or take each column's `style` (a width, a share): a phone has no table that
 * sizes columns by their words. A table wider than the screen goes in a sideways ScrollView of the app's.
 */
export default function Table<Row extends TableRow = TableRow>({ columns = [], data = [], sort, onSortChange, limit, footer, variant = 'default', id, style, ...restProps }: TableProps<Row>) {
  const { colors, look } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const web = Platform.OS === 'web';
  const [own, setOwn] = React.useState<TableSort | null>(null);
  const [all, setAll] = React.useState(false);
  const [open, setOpen] = React.useState<ReadonlySet<string>>(() => new Set());
  const made = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const rootId = id ?? `table-${made}`;
  const current = sort === undefined ? own : sort;
  const { lines, total, more } = tableLines(data, columns, current, { limit, all, open });
  const shown = lines.filter((line) => !line.hidden);
  const max = tableBarMax(data, columns);
  const first = columns[0]?.dataKey;
  const toggle = (key: string) => setOpen((was) => { const next = new Set(was); if (next.has(key)) next.delete(key); else next.add(key); return next; });
  const press = (dataKey: string) => {
    const next = tableNextSort(current, dataKey);
    if (sort === undefined) setOwn(next);
    onSortChange?.(next);
  };

  const type = (weight: '400' | '600', color: string): TextStyle => ({ ...face('sans', weight, fonts), fontSize: variant === 'plain' ? 13 : 14, lineHeight: 20, color });
  /** A column's place in a row: its own style (a width, which gives way in step with the others where the table is narrower; a share), else an equal share of the room. */
  const place = (column: TableColumn<Row>): StyleProp<ViewStyle> => (column.style ? [{ flexShrink: 1, minWidth: 0 }, column.style] : { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 });
  const box: ViewStyle = { minHeight: 40, paddingVertical: 8, paddingHorizontal: 12, justifyContent: 'center', borderColor: colors.border };
  /** What a cell holds: words in the cell's type, anything else as it is; side by side, as inline things are in a web cell. */
  const held = (content: React.ReactNode, text: TextStyle) => (
    <InheritContext.Provider value={ { color: text.color as string, text } }>
      { words(content) ? <RNText style={ [text, { flexShrink: 1 }] }>{ content }</RNText> : content }
    </InheritContext.Provider>
  );

  const cells = (row: Row, text: TextStyle, edge: ViewStyle, line?: (typeof lines)[number]) => columns.map((column, j) => {
    const { dataKey, render } = column;
    const value = row[dataKey];
    const field = tableBarField(column);
    const opener = j === 0 && line && !line.child && line.count > 0 ? (
      <Pressable
        testID="nurvus-table-open"
        role="button"
        aria-expanded={ line.open }
        aria-label={ tableOpenLabel(row, first as string, line.count) }
        { ...(web ? { 'aria-controls': `${rootId}-rows` } as object : null) }
        hitSlop={ 10 }
        onPress={ () => toggle(line.key) }
        style={ (state) => {
          const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
          return [
            { width: 24, height: 24, marginVertical: -4, marginLeft: -4, marginRight: 4, alignItems: 'center', justifyContent: 'center', borderRadius: corner(4, look), backgroundColor: hovered || state.pressed ? colors['surface-hover'] : 'transparent' },
            web ? { cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null,
            byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 1 } as ViewStyle : null,
          ] as StyleProp<ViewStyle>;
        } }
      >
        { (state) => (
          <Wings open={ !!line.open } color={ state.pressed || (state as typeof state & { hovered?: boolean }).hovered ? colors.text : colors['text-muted'] } />
        ) }
      </Pressable>
    ) : null;
    return (
      <View key={ dataKey || j } role="cell" style={ [box, edge, place(column), j === 0 && line?.child ? { paddingLeft: 12 + 24 } : null] }>
        <View style={ { flexDirection: 'row', flexWrap: opener ? 'nowrap' : 'wrap', alignItems: 'center' } }>
          { opener }
          { held(render ? render(value, dataKey, row) : value, text) }
        </View>
        { field && line ? (
          <View aria-hidden importantForAccessibility="no" style={ { width: `${tableBarShare(row, field, max) * 100}%`, height: 4, marginTop: 6, borderTopRightRadius: corner(2, look), borderBottomRightRadius: corner(2, look), backgroundColor: colors['chart-single'] } } />
        ) : null }
      </View>
    );
  });

  const under: ViewStyle = { borderBottomWidth: 1 };
  return (
    <View
      testID="nurvus-table"
      role="table"
      nativeID={ id }
      style={ [variant === 'plain' ? { alignSelf: 'stretch' } : { alignSelf: 'stretch', overflow: 'hidden', borderWidth: 1, borderColor: colors.border, borderRadius: corner(12, look), backgroundColor: colors.bg }, style] }
      { ...restProps }
    >
      <View role="rowgroup">
        <View role="row" style={ { flexDirection: 'row', backgroundColor: variant === 'plain' ? undefined : colors.surface } }>
          { columns.map((column, i) => {
            const { dataKey, title, label, sortable } = column;
            // A title left out is the dataKey; one given as '' is a header with no words, named by its label.
            const said = title === undefined ? dataKey : title;
            const unseen = title === '' && label ? { 'aria-label': label } : null;
            const way = sortable ? tableSortOf(column, current) : undefined;
            const text = type('600', way ? colors.text : colors['text-muted']);
            if (!sortable) {
              return <View key={ dataKey || i } role="columnheader" { ...unseen } style={ [box, under, place(column)] }><View style={ { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' } }>{ held(said, text) }</View></View>;
            }
            return (
              <View key={ dataKey || i } role="columnheader" { ...unseen } { ...({ 'aria-sort': way } as object) } style={ [under, { borderColor: colors.border }, place(column)] }>
                <Pressable
                  testID="nurvus-table-sort"
                  role="button"
                  accessibilityState={ way ? { selected: true } : undefined }
                  accessibilityHint={ web ? undefined : way ? `Sorted, ${way}` : 'Sorts the rows' }
                  onPress={ () => press(dataKey) }
                  style={ [box, { minHeight: 39, flexGrow: 1 }, web ? { cursor: 'pointer', outlineStyle: 'none' } as unknown as ViewStyle : null] }
                >
                  { (state) => {
                    const { hovered, focused } = state as typeof state & { hovered?: boolean; focused?: boolean };
                    return (
                      <>
                        <View style={ { flexDirection: 'row', alignItems: 'center' } }>
                          { held(said, text) }
                          <View aria-hidden importantForAccessibility="no" style={ { width: 16, height: 16, marginLeft: 4, opacity: way || hovered || focused ? 1 : 0 } }>
                            <Icon name={ !way ? 'chevron-up-down' : current?.reverse ? 'arrow-up' : 'arrow-down' } size={ 16 } color={ way ? colors.text : colors['text-muted'] } />
                          </View>
                        </View>
                        { /* The ring round the whole cell, inside it (the frame's rounded corners clip anything outside). */ }
                        { byKeys(focused) ? <View style={ { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderWidth: 2, borderColor: colors.accent, pointerEvents: 'none' } } /> : null }
                      </>
                    );
                  } }
                </Pressable>
              </View>
            );
          }) }
        </View>
      </View>
      <View role="rowgroup" nativeID={ more || lines.some((l) => l.count) ? `${rootId}-rows` : undefined }>
        { shown.map((line, i) => (
          <View key={ line.key } role="row" style={ { flexDirection: 'row' } }>
            { cells(line.row, type('400', line.child ? colors['text-muted'] : colors.text), i === shown.length - 1 ? {} : under, line) }
          </View>
        )) }
      </View>
      { more || (footer && footer.length) ? (
        <View role="rowgroup">
          { more ? (
            <View role="row" style={ { flexDirection: 'row', paddingVertical: 4, paddingHorizontal: 12, borderTopWidth: 1, borderColor: colors.border } }>
              <View role="cell" style={ { flex: 1, alignItems: 'flex-start' } }>
                <Button
                  testID="nurvus-table-more"
                  size="small"
                  type="ghost"
                  aria-expanded={ all }
                  { ...(web ? { 'aria-controls': `${rootId}-rows` } as object : null) }
                  onPress={ () => setAll((was) => !was) }
                  // Its words in line with the column's: its sides hang 8 of the cell's 12 past them, so its focus ring stays inside the frame.
                  style={ { marginHorizontal: -8, paddingHorizontal: 8 } }
                >
                  { tableMore(total, all) }
                </Button>
              </View>
            </View>
          ) : null }
          { (footer || []).map((row, i) => (
            <View key={ `f${i}` } role="row" style={ { flexDirection: 'row', backgroundColor: variant === 'plain' ? undefined : colors.surface } }>
              { cells(row, type('600', colors.text), { borderTopWidth: 1 }) }
            </View>
          )) }
        </View>
      ) : null }
    </View>
  );
}
