# TableView

A sortable, selectable, optionally editable grid: Qt's QTableView and QTableWidget.

**Qt mapping.** Header sections → `columns: [{ key, label, width, align, sortable, editable, render(row, index, value) }]` (`render` is the item delegate), rows → `rows` (objects, or arrays read by column position), `sortingEnabled` with `sort`/`defaultSort` `{ key, order }`, `selectionBehavior` (`rows` or `items`), `selectionMode`, `selectedRows`/`onSelectionChanged`, `editTriggers` → `editable` (double-click, Enter or F2; `cellChanged` → `onCellChanged(row, key, value)`), `showGrid` (default true), `alternatingRowColors`, `verticalHeader` (row numbers), `horizontalHeader: false`, `activated` → `onActivated(row, data)`.

**Use**
- 32px rows of `text-body-medium`, `borderColor-muted` rules, a sticky `bgColor-muted` header. Right-aligned columns use tabular digits. Sort indicators are `sort-asc`/`sort-desc` Octicons in `fgColor-accent`.
- Arrow keys move the current cell; Shift extends a row selection; Escape cancels an edit.

**Don't** put more than one primary action per row, or render a TableView for fewer than three rows of data (a ListView or text).
